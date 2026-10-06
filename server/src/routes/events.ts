import { Router } from "express";
import { z } from "zod";
import { HttpError, parseJson, prisma, notify, connectedIds } from "../lib.js";
import { requireAuth, h } from "../middleware.js";
import { toCard, toMatchProfile, loadFullUser, tinyUser } from "../profiles.js";
import { matchScore } from "../engine/matchScore.js";

const r = Router();
r.use(requireAuth);

// ----------------- LIST EVENTS -----------------
r.get("/events", h(async (req, res) => {
  const uid = req.user!.id;
  const isStaff = req.user!.role !== "STUDENT";
  const { kind, communityId, clubId, scope } = req.query as Record<string, string | undefined>;

  // Get user's community memberships (for meetup visibility)
  const myCommunities = new Set(
    (await prisma.communityMember.findMany({ where: { userId: uid } })).map((m) => m.communityId)
  );

  const andConditions: any[] = [];
  if (!isStaff) {
    andConditions.push({
      OR: [{ status: "APPROVED" }, { createdById: uid }],
    });
  }

  if (communityId) {
    // Events/meetups within a specific community
    andConditions.push({ hostCommunityId: communityId });
  } else if (kind === "MEETUP" || scope === "meetups") {
    // Community meetups: strictly only for communities the student has joined
    andConditions.push({ kind: "MEETUP" });
    if (!isStaff) {
      andConditions.push({ hostCommunityId: { in: Array.from(myCommunities) } });
    }
  } else if (clubId) {
    // Events hosted by a specific club
    andConditions.push({ clubId });
    if (kind === "HACKATHON") {
      andConditions.push({ OR: [{ kind: "HACKATHON" }, { isHackathon: true }] });
    } else if (kind && kind !== "ALL") {
      andConditions.push({ kind });
    }
  } else {
    // General campus calendar: MUST strictly only have official campus events hosted by official clubs
    andConditions.push({ clubId: { not: null } });
    if (kind === "HACKATHON") {
      andConditions.push({ OR: [{ kind: "HACKATHON" }, { isHackathon: true }] });
    } else if (kind && kind !== "ALL") {
      andConditions.push({ kind });
    } else {
      andConditions.push({ kind: { not: "MEETUP" } });
    }
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};

  const events = await prisma.event.findMany({
    where,
    orderBy: { startsAt: "asc" },
    include: {
      hostCommunity: { select: { id: true, name: true, slug: true, emoji: true } },
      club: { select: { id: true, name: true, slug: true, logoUrl: true, accentColor: true } },
      participants: { select: { userId: true, status: true, visibility: true, lookingForCompany: true } },
    },
  });

  // Filter out community meetups if user is not a member of that community
  const visibleEvents = events.filter((e) => {
    if (e.kind === "MEETUP" && e.hostCommunityId && !myCommunities.has(e.hostCommunityId) && !isStaff) {
      return false;
    }
    return true;
  });

  res.json(
    visibleEvents.map((e) => {
      const myRsvp = e.participants.find((p) => p.userId === uid);
      return {
        id: e.id,
        title: e.title,
        description: e.description,
        kind: e.kind,
        status: e.status,
        startsAt: e.startsAt,
        location: e.location,
        posterUrl: e.posterUrl,
        registrationUrl: e.registrationUrl,
        registrationMode: e.registrationMode,
        isHackathon: e.isHackathon,
        tags: parseJson<string[]>(e.tags, []),
        capacity: e.capacity,
        visibility: e.visibility,
        club: e.club,
        hostCommunity: e.hostCommunity,
        interestedCount: e.participants.filter((p) => p.status === "INTERESTED").length,
        goingCount: e.participants.filter((p) => p.status === "GOING").length,
        myStatus: myRsvp?.status ?? null,
        myVisibility: myRsvp?.visibility ?? "PUBLIC",
        myLookingForCompany: myRsvp?.lookingForCompany ?? false,
      };
    })
  );
}));

// ----------------- EVENT DETAILS + RSVP LISTS + GO TOGETHER -----------------
r.get("/events/:id", h(async (req, res) => {
  const uid = req.user!.id;
  const isStaff = req.user!.role !== "STUDENT";

  const e = await prisma.event.findUnique({
    where: { id: req.params.id },
    include: {
      hostCommunity: true,
      club: true,
      participants: {
        include: {
          user: {
            include: {
              interests: { include: { tag: true } },
              skills: { include: { tag: true } },
              memberships: { include: { community: true } },
            },
          },
        },
      },
      creator: { select: { id: true, name: true } },
    },
  });

  if (!e) throw new HttpError(404, "Event not found");

  // Check pending event access
  if (e.status !== "APPROVED" && !isStaff && e.createdById !== uid) {
    throw new HttpError(404, "Event pending approval");
  }

  // Check meetup membership
  if (e.kind === "MEETUP" && e.hostCommunityId && !isStaff) {
    const isMember = await prisma.communityMember.findUnique({
      where: { userId_communityId: { userId: uid, communityId: e.hostCommunityId } },
    });
    if (!isMember) throw new HttpError(403, "This meetup is only visible to community members");
  }

  const conns = await connectedIds(uid);
  const myRsvp = e.participants.find((p) => p.userId === uid);
  const me = await loadFullUser(uid);
  const meProfile = toMatchProfile(me);

  // Separate participants into Going and Interested
  const goingParticipants = e.participants.filter((p) => p.status === "GOING");
  const interestedParticipants = e.participants.filter((p) => p.status === "INTERESTED");

  // Visibility filtering
  function canSeeAttendee(p: typeof e.participants[0]) {
    if (p.userId === uid) return true;
    if (isStaff) return true;
    if (p.visibility === "PUBLIC") return true;
    if (p.visibility === "CONNECTIONS" && conns.has(p.userId)) return true;
    return false;
  }

  const visibleGoing = goingParticipants
    .filter(canSeeAttendee)
    .map((p) => ({
      ...tinyUser(p.user),
      department: p.user.department,
      semester: p.user.semester,
      connected: conns.has(p.userId),
      lookingForCompany: p.lookingForCompany,
    }));

  const visibleInterested = interestedParticipants
    .filter(canSeeAttendee)
    .map((p) => ({
      ...tinyUser(p.user),
      department: p.user.department,
      semester: p.user.semester,
      connected: conns.has(p.userId),
      lookingForCompany: p.lookingForCompany,
    }));

  const hiddenGoingCount = goingParticipants.length - visibleGoing.length;
  const hiddenInterestedCount = interestedParticipants.length - visibleInterested.length;

  // Connections going
  const connectionsGoing = goingParticipants
    .filter((p) => conns.has(p.userId) && p.userId !== uid)
    .map((p) => tinyUser(p.user));

  // "Go Together" matching pool
  // All attendees (going or interested) who toggled lookingForCompany, excluding self
  const goTogetherPool = e.participants.filter(
    (p) => p.lookingForCompany && p.userId !== uid && canSeeAttendee(p)
  );

  const goTogether = goTogetherPool
    .map((p) => {
      const targetFull = p.user;
      const targetMatch = toMatchProfile(targetFull, me, conns.has(p.userId));
      const score = matchScore(meProfile, targetMatch);
      return {
        user: toCard(targetFull, req.user!, conns.has(p.userId)),
        matchScore: score.score,
        sharedInterests: score.sharedInterests,
        status: p.status, // GOING or INTERESTED
        connected: conns.has(p.userId),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);

  res.json({
    id: e.id,
    title: e.title,
    description: e.description,
    kind: e.kind,
    status: e.status,
    startsAt: e.startsAt,
    location: e.location,
    posterUrl: e.posterUrl,
    registrationUrl: e.registrationUrl,
    registrationMode: e.registrationMode,
    proofUrls: parseJson<string[]>(e.proofUrls, []),
    reviewNote: e.reviewNote,
    isHackathon: e.isHackathon,
    tags: parseJson<string[]>(e.tags, []),
    capacity: e.capacity,
    visibility: e.visibility,
    club: e.club,
    hostCommunity: e.hostCommunity,
    creator: e.creator,

    // RSVP counts & attendee lists
    goingCount: goingParticipants.length,
    interestedCount: interestedParticipants.length,
    going: visibleGoing,
    interested: visibleInterested,
    hiddenGoingCount,
    hiddenInterestedCount,
    connectionsGoing,

    // My state
    myStatus: myRsvp?.status ?? null,
    myVisibility: myRsvp?.visibility ?? "PUBLIC",
    myLookingForCompany: myRsvp?.lookingForCompany ?? false,

    // Go Together recommendations
    goTogether,
  });
}));

// ----------------- RSVP ACTION -----------------
r.post("/events/:id/rsvp", h(async (req, res) => {
  const { status, visibility, lookingForCompany } = z
    .object({
      status: z.enum(["INTERESTED", "GOING"]).nullable(),
      visibility: z.enum(["PUBLIC", "CONNECTIONS", "HIDDEN"]).default("PUBLIC"),
      lookingForCompany: z.boolean().default(false),
    })
    .parse(req.body);

  const key = { userId_eventId: { userId: req.user!.id, eventId: req.params.id } };

  if (!status) {
    await prisma.eventParticipant.deleteMany({
      where: { userId: req.user!.id, eventId: req.params.id },
    });
  } else {
    await prisma.eventParticipant.upsert({
      where: key,
      create: {
        userId: req.user!.id,
        eventId: req.params.id,
        status,
        visibility,
        lookingForCompany,
      },
      update: {
        status,
        visibility,
        lookingForCompany,
      },
    });
  }

  res.json({ ok: true });
}));

// ----------------- CREATE EVENT -----------------
const EventCreateBody = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(3000),
  startsAt: z.string(),
  location: z.string().min(2).max(100),
  kind: z.enum(["CAMPUS", "OFFICIAL", "RECRUITMENT", "MEETUP", "HACKATHON"]).default("CAMPUS"),
  posterUrl: z.string().optional().nullable(),
  registrationUrl: z.string().url().optional().nullable(),
  registrationMode: z.enum(["NONE", "EXTERNAL", "IN_APP"]).default("NONE"),
  proofUrls: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  capacity: z.number().int().positive().optional().nullable(),
  clubId: z.string().optional().nullable(),
  hostCommunityId: z.string().optional().nullable(),
  isHackathon: z.boolean().optional(),
});

r.post("/events", h(async (req, res) => {
  const b = EventCreateBody.parse(req.body);
  const isStaff = req.user!.role !== "STUDENT";

  // Official / campus events created by students require moderator approval with proof
  const isMeetup = b.kind === "MEETUP";
  const status = isStaff || isMeetup ? "APPROVED" : "PENDING";

  if (b.clubId) {
    // Verify membership in club
    const mem = await prisma.clubMember.findUnique({
      where: { clubId_userId: { clubId: b.clubId, userId: req.user!.id } },
    });
    if (!mem && !isStaff) throw new HttpError(403, "You must be a club member to create events for this club");
  }

  const e = await prisma.event.create({
    data: {
      title: b.title,
      description: b.description,
      kind: b.kind,
      status,
      startsAt: new Date(b.startsAt),
      location: b.location,
      createdById: req.user!.id,
      posterUrl: b.posterUrl,
      registrationUrl: b.registrationUrl,
      registrationMode: b.registrationMode,
      proofUrls: JSON.stringify(b.proofUrls),
      tags: JSON.stringify(b.tags),
      capacity: b.capacity,
      clubId: b.clubId,
      hostCommunityId: b.hostCommunityId,
      isHackathon: b.isHackathon ?? (b.kind === "HACKATHON"),
      visibility: isMeetup ? "COMMUNITY" : "CAMPUS",
    },
  });

  // If approved and clubId exists, notify club followers
  if (status === "APPROVED" && b.clubId) {
    const followers = await prisma.clubFollower.findMany({
      where: { clubId: b.clubId, userId: { not: req.user!.id } },
      select: { userId: true },
    });
    const club = await prisma.club.findUnique({ where: { id: b.clubId }, select: { name: true } });
    for (const f of followers) {
      await notify(f.userId, "CLUB_EVENT", `${club?.name || "A club you follow"} posted a new event: ${b.title}`, `/events/${e.id}`);
    }
  }

  // If approved and tags exist, notify matching students
  if (status === "APPROVED" && b.tags.length) {
    const interested = await prisma.user.findMany({
      where: {
        id: { not: req.user!.id },
        interests: { some: { tag: { name: { in: b.tags } } } },
      },
      select: { id: true },
      take: 200,
    });
    for (const u of interested) {
      await notify(u.id, "EVENT", `New event for you: ${b.title}`, `/events/${e.id}`);
    }
  }

  res.json({ id: e.id, status });
}));

// ----------------- UPDATE / RESUBMIT EVENT -----------------
r.put("/events/:id", h(async (req, res) => {
  const existing = await prisma.event.findUniqueOrThrow({ where: { id: req.params.id } });
  const isStaff = req.user!.role !== "STUDENT";
  if (existing.createdById !== req.user!.id && !isStaff) {
    throw new HttpError(403, "Only the creator or admin can update this event");
  }

  const b = EventCreateBody.partial().parse(req.body);
  const updated = await prisma.event.update({
    where: { id: req.params.id },
    data: {
      ...(b.title ? { title: b.title } : {}),
      ...(b.description ? { description: b.description } : {}),
      ...(b.startsAt ? { startsAt: new Date(b.startsAt) } : {}),
      ...(b.location ? { location: b.location } : {}),
      ...(b.kind ? { kind: b.kind } : {}),
      ...(b.posterUrl !== undefined ? { posterUrl: b.posterUrl } : {}),
      ...(b.registrationUrl !== undefined ? { registrationUrl: b.registrationUrl } : {}),
      ...(b.registrationMode ? { registrationMode: b.registrationMode } : {}),
      ...(b.proofUrls ? { proofUrls: JSON.stringify(b.proofUrls) } : {}),
      ...(b.tags ? { tags: JSON.stringify(b.tags) } : {}),
      ...(b.capacity !== undefined ? { capacity: b.capacity } : {}),
      // If was rejected, reset to pending for re-review
      ...(existing.status === "REJECTED" ? { status: "PENDING", reviewNote: null } : {}),
    },
  });

  res.json(updated);
}));

export default r;
