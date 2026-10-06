import { Router } from "express";
import { z } from "zod";
import { HttpError, parseJson, prisma, notify } from "../lib.js";
import { requireAuth, h } from "../middleware.js";
import { tinyUser } from "../profiles.js";

const r = Router();
r.use(requireAuth);

async function checkClubManager(clubId: string, userId: string, role: string) {
  if (role !== "STUDENT") return true;
  const mem = await prisma.clubMember.findUnique({
    where: { clubId_userId: { clubId, userId } },
  });
  if (!mem || !mem.canManage) {
    throw new HttpError(403, "You do not have management permissions for this club");
  }
  return true;
}

// ----------------- CLUBS DIRECTORY -----------------
r.get("/clubs", h(async (req, res) => {
  const { category, campus, recruiting } = req.query as Record<string, string | undefined>;
  const where: any = {};
  if (category) where.category = category;
  if (campus) where.campus = campus;
  if (recruiting === "true") where.recruiting = true;

  const clubs = await prisma.club.findMany({
    where,
    include: {
      _count: { select: { members: true, drives: true, events: true, followers: true } },
      domains: { select: { id: true, name: true, icon: true } },
      drives: {
        where: { status: "OPEN" },
        select: { id: true, title: true, closesAt: true },
        take: 1,
      },
    },
    orderBy: [{ recruiting: "desc" }, { name: "asc" }],
  });

  res.json(
    clubs.map((c) => ({
      ...c,
      memberCount: c._count.members,
      eventCount: c._count.events,
      followersCount: c._count.followers,
      activeDrive: c.drives[0] || null,
      _count: undefined,
      drives: undefined,
    }))
  );
}));

const ClubCreateBody = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(60),
  tagline: z.string().min(5).max(140),
  description: z.string().min(10).max(3000),
  logoUrl: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  accentColor: z.string().default("#4f46e5"),
  category: z.enum(["TECH", "CULTURAL", "SPORTS", "SOCIAL", "LITERARY", "ENTREPRENEURSHIP"]),
  campus: z.enum(["RR", "EC", "ALL"]),
  facultyName: z.string().optional().nullable(),
  facultyEmail: z.string().email().optional().nullable(),
  instagram: z.string().optional().nullable(),
  website: z.string().optional().nullable(),
  proofUrls: z.array(z.string()).default([]),
});

r.post("/clubs", h(async (req, res) => {
  const b = ClubCreateBody.parse(req.body);
  const uid = req.user!.id;
  const isStaff = req.user!.role !== "STUDENT";

  const dup = await prisma.club.findUnique({ where: { slug: b.slug } });
  if (dup) throw new HttpError(409, "A club with this slug handle already exists");

  const club = await prisma.club.create({
    data: {
      name: b.name,
      slug: b.slug.toLowerCase().trim(),
      tagline: b.tagline,
      description: b.description,
      logoUrl: b.logoUrl,
      coverUrl: b.coverUrl,
      accentColor: b.accentColor,
      category: b.category,
      campus: b.campus,
      facultyName: b.facultyName,
      facultyEmail: b.facultyEmail,
      instagram: b.instagram,
      website: b.website,
      proofUrls: JSON.stringify(b.proofUrls),
      verified: isStaff,
      members: {
        create: {
          userId: uid,
          role: "PRESIDENT",
          title: "Founder & President",
          canManage: true,
        },
      },
    },
  });

  res.json(club);
}));

r.get("/clubs/:slug", h(async (req, res) => {
  const c = await prisma.club.findUnique({
    where: { slug: req.params.slug },
    include: {
      followers: { select: { userId: true } },
      highlights: { orderBy: [{ order: "asc" }, { createdAt: "desc" }] },
      members: {
        include: {
          user: {
            select: { id: true, name: true, avatarColor: true, department: true, semester: true, verified: true },
          },
        },
        orderBy: [{ role: "asc" }, { since: "asc" }],
      },
      domains: {
        include: {
          work: { orderBy: { date: "desc" } },
        },
      },
      events: {
        orderBy: { startsAt: "asc" },
        include: { _count: { select: { participants: true } } },
      },
      drives: {
        orderBy: { createdAt: "desc" },
        include: {
          domains: {
            include: { domain: true },
          },
        },
      },
    },
  });

  if (!c) throw new HttpError(404, "Club not found");

  const isManager =
    req.user!.role !== "STUDENT" ||
    c.members.some((m) => m.userId === req.user!.id && m.canManage);

  // Group members by hierarchy: PRESIDENT -> VICE_PRESIDENT -> SECRETARY -> DOMAIN_HEAD -> CORE -> MEMBER
  const roleOrder: Record<string, number> = {
    PRESIDENT: 1,
    VICE_PRESIDENT: 2,
    SECRETARY: 3,
    DOMAIN_HEAD: 4,
    CORE: 5,
    MEMBER: 6,
  };

  const sortedMembers = [...c.members].sort(
    (a, b) => (roleOrder[a.role] || 99) - (roleOrder[b.role] || 99)
  );

  res.json({
    ...c,
    isManager,
    isFollowing: c.followers.some((f) => f.userId === req.user!.id),
    followersCount: c.followers.length,
    highlights: c.highlights,
    proofUrls: parseJson<string[]>(c.proofUrls, []),
    members: sortedMembers.map((m) => ({
      userId: m.userId,
      user: m.user,
      role: m.role,
      title: m.title,
      domainId: m.domainId,
      canManage: m.canManage,
      since: m.since,
    })),
    domains: c.domains.map((d) => {
      const head = sortedMembers.find((m) => m.domainId === d.id && m.role === "DOMAIN_HEAD");
      return {
        ...d,
        works: d.work,
        head: head ? { name: head.user.name, avatarColor: head.user.avatarColor, title: head.title } : null,
      };
    }),
    events: c.events.map((e) => ({
      ...e,
      tags: parseJson<string[]>(e.tags, []),
      attendeesCount: e._count.participants,
      _count: undefined,
    })),
    drives: c.drives.map((d) => ({
      ...d,
      eligibleYears: parseJson<string[]>(d.eligibleYears, []),
      domains: d.domains.map((dd) => ({
        ...dd,
        questions: parseJson<any[]>(dd.questions, []),
      })),
    })),
  });
}));

// Follow / Unfollow Club
r.post("/clubs/:slug/follow", h(async (req, res) => {
  const uid = req.user!.id;
  const club = await prisma.club.findUnique({ where: { slug: req.params.slug } });
  if (!club) throw new HttpError(404, "Club not found");

  const existing = await prisma.clubFollower.findUnique({
    where: { clubId_userId: { clubId: club.id, userId: uid } },
  });

  if (existing) {
    await prisma.clubFollower.delete({
      where: { clubId_userId: { clubId: club.id, userId: uid } },
    });
    res.json({ following: false });
  } else {
    await prisma.clubFollower.create({
      data: { clubId: club.id, userId: uid },
    });
    res.json({ following: true });
  }
}));

// Add Club Highlight
const HighlightBody = z.object({
  title: z.string().min(2).max(100),
  description: z.string().min(5).max(1000),
  category: z.enum(["PAST_EVENT", "ACHIEVEMENT", "WORKSHOP", "MEDIA"]).default("PAST_EVENT"),
  mediaUrl: z.string().optional().nullable(),
  externalUrl: z.string().url().optional().nullable(),
  date: z.string().optional().nullable(),
  order: z.number().int().default(0),
});

r.post("/clubs/:slug/highlights", h(async (req, res) => {
  const club = await prisma.club.findUnique({ where: { slug: req.params.slug } });
  if (!club) throw new HttpError(404, "Club not found");
  await checkClubManager(club.id, req.user!.id, req.user!.role);

  const b = HighlightBody.parse(req.body);
  const highlight = await prisma.clubHighlight.create({
    data: {
      clubId: club.id,
      title: b.title,
      description: b.description,
      category: b.category,
      mediaUrl: b.mediaUrl,
      externalUrl: b.externalUrl,
      date: b.date ? new Date(b.date) : null,
      order: b.order,
    },
  });

  res.json(highlight);
}));

// Delete Club Highlight
r.delete("/clubs/:slug/highlights/:id", h(async (req, res) => {
  const club = await prisma.club.findUnique({ where: { slug: req.params.slug } });
  if (!club) throw new HttpError(404, "Club not found");
  await checkClubManager(club.id, req.user!.id, req.user!.role);

  await prisma.clubHighlight.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
}));

// Update Club
r.put("/clubs/:id", h(async (req, res) => {
  await checkClubManager(req.params.id, req.user!.id, req.user!.role);
  const ClubUpdate = z.object({
    tagline: z.string().max(200).optional(),
    description: z.string().max(3000).optional(),
    logoUrl: z.string().optional().nullable(),
    coverUrl: z.string().optional().nullable(),
    accentColor: z.string().optional(),
    instagram: z.string().optional().nullable(),
    website: z.string().optional().nullable(),
    recruiting: z.boolean().optional(),
  });
  const b = ClubUpdate.parse(req.body);
  const updated = await prisma.club.update({
    where: { id: req.params.id },
    data: b,
  });
  res.json(updated);
}));

// Add Club Member
r.post("/clubs/:id/members", h(async (req, res) => {
  await checkClubManager(req.params.id, req.user!.id, req.user!.role);
  const MemberBody = z.object({
    userId: z.string(),
    role: z.enum(["PRESIDENT", "VICE_PRESIDENT", "SECRETARY", "DOMAIN_HEAD", "CORE", "MEMBER"]),
    domainId: z.string().optional().nullable(),
    title: z.string().max(100).optional().nullable(),
    canManage: z.boolean().default(false),
  });
  const b = MemberBody.parse(req.body);
  const mem = await prisma.clubMember.upsert({
    where: { clubId_userId: { clubId: req.params.id, userId: b.userId } },
    create: {
      clubId: req.params.id,
      userId: b.userId,
      role: b.role,
      domainId: b.domainId,
      title: b.title,
      canManage: b.canManage || ["PRESIDENT", "VICE_PRESIDENT"].includes(b.role),
    },
    update: {
      role: b.role,
      domainId: b.domainId,
      title: b.title,
      canManage: b.canManage,
    },
  });
  res.json(mem);
}));

// Update Club Member
r.put("/clubs/:id/members/:userId", h(async (req, res) => {
  await checkClubManager(req.params.id, req.user!.id, req.user!.role);
  const MemberUpdate = z.object({
    role: z.enum(["PRESIDENT", "VICE_PRESIDENT", "SECRETARY", "DOMAIN_HEAD", "CORE", "MEMBER"]).optional(),
    domainId: z.string().optional().nullable(),
    title: z.string().max(100).optional().nullable(),
    canManage: z.boolean().optional(),
  });
  const b = MemberUpdate.parse(req.body);
  const mem = await prisma.clubMember.update({
    where: { clubId_userId: { clubId: req.params.id, userId: req.params.userId } },
    data: b,
  });
  res.json(mem);
}));

// Remove Club Member
r.delete("/clubs/:id/members/:userId", h(async (req, res) => {
  await checkClubManager(req.params.id, req.user!.id, req.user!.role);
  await prisma.clubMember.delete({
    where: { clubId_userId: { clubId: req.params.id, userId: req.params.userId } },
  });
  res.json({ ok: true });
}));

// Add Club Domain
r.post("/clubs/:id/domains", h(async (req, res) => {
  await checkClubManager(req.params.id, req.user!.id, req.user!.role);
  const DomainBody = z.object({
    name: z.string().min(2).max(60),
    description: z.string().max(500),
    icon: z.string().default("Tag"),
  });
  const b = DomainBody.parse(req.body);
  const d = await prisma.clubDomain.create({
    data: {
      clubId: req.params.id,
      name: b.name,
      description: b.description,
      icon: b.icon,
    },
  });
  res.json(d);
}));

// Add Domain Work item
r.post("/domains/:id/work", h(async (req, res) => {
  const domain = await prisma.clubDomain.findUniqueOrThrow({ where: { id: req.params.id } });
  await checkClubManager(domain.clubId, req.user!.id, req.user!.role);
  const WorkBody = z.object({
    title: z.string().min(2).max(100),
    description: z.string().max(2000),
    mediaUrl: z.string().optional().nullable(),
    mediaType: z.enum(["image", "gif", "video", "file"]).optional().nullable(),
    externalUrl: z.string().url().optional().nullable(),
    date: z.string().optional().nullable(),
  });
  const b = WorkBody.parse(req.body);
  const work = await prisma.domainWork.create({
    data: {
      domainId: domain.id,
      title: b.title,
      description: b.description,
      mediaUrl: b.mediaUrl,
      mediaType: b.mediaType,
      externalUrl: b.externalUrl,
      date: b.date ? new Date(b.date) : null,
    },
  });
  res.json(work);
}));

// ----------------- RECRUITMENT DRIVES -----------------

// Create Recruitment Drive (Creates Drive + auto-creates RECRUITMENT event)
r.post("/clubs/:id/drives", h(async (req, res) => {
  const clubId = req.params.id;
  await checkClubManager(clubId, req.user!.id, req.user!.role);
  const club = await prisma.club.findUniqueOrThrow({ where: { id: clubId } });

  const DriveBody = z.object({
    title: z.string().min(3).max(120),
    description: z.string().max(3000),
    opensAt: z.string(),
    closesAt: z.string(),
    eligibility: z.string().max(200),
    eligibleYears: z.array(z.string()).default([]),
    domains: z.array(
      z.object({
        domainId: z.string(),
        seats: z.number().int().positive().optional().nullable(),
        requirements: z.string().max(1000),
        formUrl: z.string().url().optional().nullable(),
        questions: z.array(z.string()).default([]),
      })
    ).min(1),
  });

  const b = DriveBody.parse(req.body);
  const closesDate = new Date(b.closesAt);

  // 1. Create recruitment event for campus events calendar
  const event = await prisma.event.create({
    data: {
      title: `${club.name} Recruitment Drive: ${b.title}`,
      description: b.description,
      kind: "RECRUITMENT",
      status: "APPROVED",
      startsAt: closesDate,
      location: `${club.campus} Campus & Online`,
      clubId: club.id,
      createdById: req.user!.id,
      posterUrl: club.coverUrl,
      registrationMode: "IN_APP",
      tags: JSON.stringify(["Recruitment", club.category, club.name]),
      visibility: "CAMPUS",
    },
  });

  // 2. Create RecruitmentDrive record
  const drive = await prisma.recruitmentDrive.create({
    data: {
      clubId: club.id,
      eventId: event.id,
      title: b.title,
      description: b.description,
      opensAt: new Date(b.opensAt),
      closesAt: closesDate,
      eligibility: b.eligibility,
      eligibleYears: JSON.stringify(b.eligibleYears),
      status: "OPEN",
      domains: {
        create: b.domains.map((d) => ({
          domainId: d.domainId,
          seats: d.seats,
          requirements: d.requirements,
          formUrl: d.formUrl,
          questions: JSON.stringify(d.questions),
        })),
      },
    },
    include: {
      domains: { include: { domain: true } },
    },
  });

  // Update club recruiting flag
  await prisma.club.update({ where: { id: club.id }, data: { recruiting: true } });

  res.json(drive);
}));

// Get Drive Details with Domains & User's Application status
r.get("/drives/:id", h(async (req, res) => {
  const drive = await prisma.recruitmentDrive.findUnique({
    where: { id: req.params.id },
    include: {
      club: {
        select: { id: true, name: true, slug: true, logoUrl: true, coverUrl: true, campus: true, accentColor: true },
      },
      domains: {
        include: {
          domain: {
            include: {
              work: { orderBy: { date: "desc" }, take: 4 },
            },
          },
        },
      },
    },
  });

  if (!drive) throw new HttpError(404, "Recruitment drive not found");

  // Check if current user applied to any domain in this drive
  const myApplications = await prisma.application.findMany({
    where: { driveId: drive.id, userId: req.user!.id },
    include: {
      interview: true,
      driveDomain: { include: { domain: true } },
    },
  });

  res.json({
    ...drive,
    eligibleYears: parseJson<string[]>(drive.eligibleYears, []),
    domains: drive.domains.map((dd) => ({
      ...dd,
      questions: parseJson<string[]>(dd.questions, []),
      domain: {
        ...dd.domain,
        works: dd.domain.work,
      },
      myApplication: myApplications.find((a) => a.driveDomainId === dd.id) || null,
    })),
  });
}));

// Student Applies to Drive Domain(s)
r.post("/drives/:id/apply", h(async (req, res) => {
  const driveId = req.params.id;
  const drive = await prisma.recruitmentDrive.findUniqueOrThrow({
    where: { id: driveId },
    include: { club: true },
  });

  if (drive.status !== "OPEN") throw new HttpError(400, "This recruitment drive is not currently open");

  const ApplyBody = z.object({
    domainIds: z.array(z.string()).min(1),
    answers: z.record(z.string()).default({}),
    showcaseIds: z.array(z.string()).default([]),
    externalFormSubmitted: z.boolean().default(false),
  });

  const b = ApplyBody.parse(req.body);
  const uid = req.user!.id;

  const createdApplications = [];
  for (const ddId of b.domainIds) {
    const app = await prisma.application.upsert({
      where: {
        driveId_driveDomainId_userId: {
          driveId,
          driveDomainId: ddId,
          userId: uid,
        },
      },
      create: {
        driveId,
        driveDomainId: ddId,
        userId: uid,
        answers: JSON.stringify(b.answers),
        showcaseIds: JSON.stringify(b.showcaseIds),
        externalFormSubmitted: b.externalFormSubmitted,
        status: "APPLIED",
      },
      update: {
        answers: JSON.stringify(b.answers),
        showcaseIds: JSON.stringify(b.showcaseIds),
        externalFormSubmitted: b.externalFormSubmitted,
      },
    });
    createdApplications.push(app);
  }

  // Notify club managers
  const managers = await prisma.clubMember.findMany({
    where: { clubId: drive.clubId, canManage: true },
    select: { userId: true },
  });
  for (const m of managers) {
    await notify(
      m.userId,
      "CLUB",
      `New application from ${req.user!.name} for ${drive.title}`,
      `/clubs/${drive.club.slug}/recruitment/${drive.id}/review`
    );
  }

  res.json({ ok: true, count: createdApplications.length });
}));

// Current Student's Applications
r.get("/me/applications", h(async (req, res) => {
  const apps = await prisma.application.findMany({
    where: { userId: req.user!.id },
    include: {
      drive: {
        include: {
          club: {
            select: { id: true, name: true, slug: true, logoUrl: true, accentColor: true },
          },
        },
      },
      driveDomain: {
        include: { domain: true },
      },
      interview: true,
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(
    apps.map((a) => ({
      ...a,
      answers: parseJson<Record<string, string>>(a.answers, {}),
      showcaseIds: parseJson<string[]>(a.showcaseIds, []),
    }))
  );
}));

// Reviewer: List Applications for a Drive
r.get("/drives/:id/applications", h(async (req, res) => {
  const drive = await prisma.recruitmentDrive.findUniqueOrThrow({
    where: { id: req.params.id },
    include: { club: true },
  });
  await checkClubManager(drive.clubId, req.user!.id, req.user!.role);

  const apps = await prisma.application.findMany({
    where: { driveId: drive.id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarColor: true,
          department: true,
          semester: true,
          interests: { include: { tag: true } },
          skills: { include: { tag: true } },
        },
      },
      driveDomain: {
        include: { domain: true },
      },
      interview: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Also prefetch attached showcase items for these applications
  const allShowcaseIds = [
    ...new Set(apps.flatMap((a) => parseJson<string[]>(a.showcaseIds, []))),
  ];
  const showcases = allShowcaseIds.length
    ? await prisma.showcaseItem.findMany({ where: { id: { in: allShowcaseIds } } })
    : [];
  const showcaseMap = new Map(showcases.map((s) => [s.id, { ...s, skills: parseJson(s.skills, []) }]));

  res.json(
    apps.map((a) => ({
      ...a,
      answers: parseJson<Record<string, string>>(a.answers, {}),
      showcaseItems: parseJson<string[]>(a.showcaseIds, [])
        .map((id) => showcaseMap.get(id))
        .filter(Boolean),
      user: {
        ...a.user,
        interests: a.user.interests.map((i) => ({ name: i.tag.name, level: i.level })),
        skills: a.user.skills.map((s) => ({ name: s.tag.name, level: s.level })),
      },
    }))
  );
}));

// Reviewer: Update Application Status (SHORTLISTED, SELECTED, REJECTED, etc.)
r.post("/applications/:id/status", h(async (req, res) => {
  const app = await prisma.application.findUniqueOrThrow({
    where: { id: req.params.id },
    include: {
      drive: { include: { club: true } },
      driveDomain: true,
      user: true,
    },
  });

  await checkClubManager(app.drive.clubId, req.user!.id, req.user!.role);

  const StatusBody = z.object({
    status: z.enum(["APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED", "WITHDRAWN"]),
    reviewerNote: z.string().max(1000).optional().nullable(),
  });

  const b = StatusBody.parse(req.body);

  const updated = await prisma.application.update({
    where: { id: app.id },
    data: {
      status: b.status,
      reviewerNote: b.reviewerNote,
    },
  });

  // If SELECTED, auto-add applicant as club member!
  if (b.status === "SELECTED") {
    await prisma.clubMember.upsert({
      where: { clubId_userId: { clubId: app.drive.clubId, userId: app.userId } },
      create: {
        clubId: app.drive.clubId,
        userId: app.userId,
        role: "MEMBER",
        domainId: app.driveDomain.domainId,
        title: "Member",
        canManage: false,
      },
      update: {
        domainId: app.driveDomain.domainId,
      },
    });
  }

  // Send student notification
  await notify(
    app.userId,
    "CLUB",
    `Application update: You are ${b.status} for ${app.drive.club.name} (${app.drive.title})`,
    `/applications`
  );

  res.json(updated);
}));

// Reviewer: Schedule Interview
r.post("/applications/:id/interview", h(async (req, res) => {
  const app = await prisma.application.findUniqueOrThrow({
    where: { id: req.params.id },
    include: {
      drive: { include: { club: true } },
      user: true,
    },
  });

  await checkClubManager(app.drive.clubId, req.user!.id, req.user!.role);

  const InterviewBody = z.object({
    startsAt: z.string(),
    durationMin: z.number().int().min(5).max(120).default(15),
    mode: z.enum(["ONLINE", "IN_PERSON"]).default("ONLINE"),
    meetingUrl: z.string().url().optional().nullable(),
    location: z.string().max(100).optional().nullable(),
    notes: z.string().max(500).optional().nullable(),
  });

  const b = InterviewBody.parse(req.body);

  const interview = await prisma.interview.upsert({
    where: { applicationId: app.id },
    create: {
      applicationId: app.id,
      startsAt: new Date(b.startsAt),
      durationMin: b.durationMin,
      mode: b.mode,
      meetingUrl: b.meetingUrl,
      location: b.location,
      notes: b.notes,
    },
    update: {
      startsAt: new Date(b.startsAt),
      durationMin: b.durationMin,
      mode: b.mode,
      meetingUrl: b.meetingUrl,
      location: b.location,
      notes: b.notes,
    },
  });

  await prisma.application.update({
    where: { id: app.id },
    data: { status: "INTERVIEW" },
  });

  // Notify student
  await notify(
    app.userId,
    "CLUB",
    `Interview scheduled with ${app.drive.club.name} for ${new Date(b.startsAt).toLocaleString()}`,
    `/applications`
  );

  res.json(interview);
}));

// Generate iCalendar (.ics) download for an interview
r.get("/interviews/:id/ics", h(async (req, res) => {
  const interview = await prisma.interview.findUniqueOrThrow({
    where: { id: req.params.id },
    include: {
      application: {
        include: {
          drive: { include: { club: true } },
          driveDomain: { include: { domain: true } },
        },
      },
    },
  });

  const start = new Date(interview.startsAt);
  const end = new Date(start.getTime() + interview.durationMin * 60000);
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const formatIcsDate = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

  const clubName = interview.application.drive.club.name;
  const domainName = interview.application.driveDomain.domain.name;
  const location = interview.mode === "ONLINE" ? interview.meetingUrl || "Online Meeting" : interview.location || "Campus";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PESUnify//ClubRecruitment//EN",
    "BEGIN:VEVENT",
    `UID:${interview.id}@pesunify.pes.edu`,
    `DTSTAMP:${formatIcsDate(new Date())}`,
    `DTSTART:${formatIcsDate(start)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${clubName} Interview - ${domainName}`,
    `DESCRIPTION:Recruitment Interview with ${clubName} for ${domainName} domain.\\nNotes: ${interview.notes || "None"}\\nMeeting Link: ${interview.meetingUrl || "N/A"}`,
    `LOCATION:${location}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  res.setHeader("Content-Type", "text/calendar; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="interview-${interview.id}.ics"`);
  res.send(ics);
}));

export default r;
