import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { HttpError, notify, parseJson, prisma } from "../lib.js";
import { h, requireAuth } from "../middleware.js";
import { candidatePool, fullUserInclude, loadFullUser, tinyUser, toCandidate, toCard, toMatchProfile } from "../profiles.js";
import { suggestForTeam } from "../engine/teamMatcher.js";
import { ensureTeamRoom } from "./chat.js";

const r = Router();
r.use(requireAuth);

export const teamSummaryInclude = {
  leader: true,
  event: true,
  slots: { include: { members: { include: { user: true } } } },
  members: { include: { user: { include: { skills: { include: { tag: true } } } } } },
} satisfies Prisma.TeamInclude;

type TeamWith = Prisma.TeamGetPayload<{ include: typeof teamSummaryInclude }>;

export function teamSummary(t: TeamWith) {
  const slots = t.slots.map((s) => ({
    id: s.id,
    role: s.role,
    skills: parseJson<string[]>(s.skills, []),
    needed: s.needed,
    filled: s.members.length,
    members: s.members.map((m) => tinyUser(m.user)),
  }));
  return {
    id: t.id,
    name: t.name,
    project: t.project,
    description: t.description,
    tags: parseJson<string[]>(t.tags, []),
    deadline: t.deadline,
    leader: tinyUser(t.leader),
    event: t.event ? { id: t.event.id, title: t.event.title } : null,
    slots,
    openSlots: slots.filter((s) => s.filled < s.needed),
    members: t.members.map((m) => tinyUser(m.user)),
    memberSkills: [...new Set(t.members.flatMap((m) => m.user.skills.map((s) => s.tag.name)))],
  };
}

async function loadTeam(id: string) {
  const t = await prisma.team.findUnique({ where: { id }, include: teamSummaryInclude });
  if (!t) throw new HttpError(404, "Team not found");
  return t;
}

r.get("/teams", h(async (req, res) => {
  const where = req.query.eventId ? { eventId: String(req.query.eventId) } : {};
  const teams = await prisma.team.findMany({ where, include: teamSummaryInclude, orderBy: { createdAt: "desc" } });
  res.json(teams.map(teamSummary));
}));

r.get("/teams/mine", h(async (req, res) => {
  const uid = req.user!.id;
  const teams = await prisma.team.findMany({ where: { members: { some: { userId: uid } } }, include: teamSummaryInclude });
  const invites = await prisma.teamRequest.findMany({ where: { userId: uid, kind: "INVITE", status: "PENDING" }, include: { team: true, slot: true } });
  res.json({
    teams: teams.map(teamSummary),
    invites: invites.map((i) => ({ id: i.id, team: { id: i.team.id, name: i.team.name, project: i.team.project }, role: i.slot.role, note: i.note })),
  });
}));

const TeamBody = z.object({
  name: z.string().min(2).max(50),
  project: z.string().min(2).max(100),
  description: z.string().max(1000).default(""),
  tags: z.array(z.string()).default([]),
  eventId: z.string().optional().nullable(),
  deadline: z.string().optional().nullable(),
  slots: z.array(z.object({ role: z.string().min(1), skills: z.array(z.string()).min(1), needed: z.number().int().min(1).max(5) })).min(1).max(8),
  mySlotIndex: z.number().int().optional().nullable(),
});

r.post("/teams", h(async (req, res) => {
  const b = TeamBody.parse(req.body);
  const uid = req.user!.id;
  const team = await prisma.team.create({
    data: {
      name: b.name, project: b.project, description: b.description, tags: JSON.stringify(b.tags), leaderId: uid,
      eventId: b.eventId || null, deadline: b.deadline ? new Date(b.deadline) : null,
      slots: { create: b.slots.map((s) => ({ role: s.role, skills: JSON.stringify(s.skills), needed: s.needed })) },
    },
    include: { slots: true },
  });
  const mySlot = b.mySlotIndex != null ? team.slots.find((s) => s.role === b.slots[b.mySlotIndex!]?.role) : undefined;
  await prisma.teamMember.create({ data: { teamId: team.id, userId: uid, slotId: mySlot?.id } });
  await ensureTeamRoom(team.id, `${team.name} (team)`, [uid]);
  if (b.eventId) {
    await prisma.eventParticipant.upsert({ where: { userId_eventId: { userId: uid, eventId: b.eventId } }, create: { userId: uid, eventId: b.eventId, status: "GOING" }, update: { status: "GOING" } });
  }
  res.json({ id: team.id });
}));

r.get("/teams/:id", h(async (req, res) => {
  const uid = req.user!.id;
  const t = await loadTeam(req.params.id);
  const isLeader = t.leaderId === uid;
  const isMember = t.members.some((m) => m.userId === uid);
  const requests = await prisma.teamRequest.findMany({ where: { teamId: t.id, status: "PENDING" }, include: { user: { include: fullUserInclude }, slot: true } });
  const room = isMember ? await prisma.chatRoom.findUnique({ where: { teamId: t.id } }) : null;
  res.json({
    team: teamSummary(t),
    isLeader,
    isMember,
    chatRoomId: room?.id,
    myRequest: requests.find((q) => q.userId === uid && q.kind === "REQUEST") ?? null,
    myInvite: requests.find((q) => q.userId === uid && q.kind === "INVITE") ?? null,
    requests: isLeader
      ? requests.filter((q) => q.kind === "REQUEST").map((q) => ({ id: q.id, note: q.note, role: q.slot.role, slotId: q.slotId, user: toCard(q.user) }))
      : [],
    invited: isLeader ? requests.filter((q) => q.kind === "INVITE").map((q) => ({ userId: q.userId, slotId: q.slotId })) : [],
  });
}));

/** AI teammate suggestions — complementary skills for each open slot */
r.get("/teams/:id/suggestions", h(async (req, res) => {
  const t = await loadTeam(req.params.id);
  const summary = teamSummary(t);
  const memberIds = new Set(t.members.map((m) => m.userId));
  const pool = (await candidatePool(req.user!)).filter((u) => !memberIds.has(u.id));
  const byId = new Map(pool.map((u) => [u.id, u]));
  const result = suggestForTeam(pool.map(toCandidate), {
    tags: summary.tags,
    memberSkills: summary.memberSkills,
    slots: summary.openSlots.map((s) => ({ id: s.id, role: s.role, skills: s.skills, open: s.needed - s.filled })),
  });
  res.json(result.map((slot) => ({ ...slot, suggestions: slot.suggestions.map((s) => ({ ...s, user: toCard(byId.get(s.candidateId)!) })) })));
}));

r.post("/teams/:id/requests", h(async (req, res) => {
  const { slotId, note } = z.object({ slotId: z.string(), note: z.string().max(300).optional() }).parse(req.body);
  const t = await loadTeam(req.params.id);
  const uid = req.user!.id;
  if (t.members.some((m) => m.userId === uid)) throw new HttpError(409, "You're already in this team");
  const slot = t.slots.find((s) => s.id === slotId);
  if (!slot || slot.members.length >= slot.needed) throw new HttpError(400, "That role is already filled");
  const dup = await prisma.teamRequest.findFirst({ where: { teamId: t.id, userId: uid, status: "PENDING" } });
  if (dup) throw new HttpError(409, "You already have a pending request for this team");
  await prisma.teamRequest.create({ data: { teamId: t.id, userId: uid, slotId, note, kind: "REQUEST" } });
  await notify(t.leaderId, "TEAM_REQUEST", `${req.user!.name} requested to join ${t.name} as ${slot.role}`, `/teams/${t.id}`);
  res.json({ ok: true });
}));

r.post("/teams/:id/invite", h(async (req, res) => {
  const { userId, slotId } = z.object({ userId: z.string(), slotId: z.string() }).parse(req.body);
  const t = await loadTeam(req.params.id);
  if (t.leaderId !== req.user!.id) throw new HttpError(403, "Only the team leader can invite");
  const slot = t.slots.find((s) => s.id === slotId);
  if (!slot) throw new HttpError(400, "Unknown role");
  const blocked = await prisma.block.findFirst({ where: { OR: [{ blockerId: userId, blockedId: req.user!.id }, { blockerId: req.user!.id, blockedId: userId }] } });
  if (blocked) throw new HttpError(403, "Can't invite this user");
  const dup = await prisma.teamRequest.findFirst({ where: { teamId: t.id, userId, status: "PENDING" } });
  if (dup) throw new HttpError(409, "Already invited");
  await prisma.teamRequest.create({ data: { teamId: t.id, userId, slotId, kind: "INVITE", note: `Invited by ${req.user!.name}` } });
  await notify(userId, "TEAM_INVITE", `${req.user!.name} invited you to join ${t.name} as ${slot.role}`, `/teams/${t.id}`);
  res.json({ ok: true });
}));

async function decide(reqId: string, uid: string, accept: boolean) {
  const q = await prisma.teamRequest.findUnique({ where: { id: reqId }, include: { team: true, slot: { include: { members: true } } } });
  if (!q || q.status !== "PENDING") throw new HttpError(404, "Request not found");
  const allowed = q.kind === "REQUEST" ? q.team.leaderId === uid : q.userId === uid;
  if (!allowed) throw new HttpError(403, "Not allowed");
  if (!accept) {
    await prisma.teamRequest.update({ where: { id: q.id }, data: { status: "REJECTED" } });
    return q;
  }
  if (q.slot.members.length >= q.slot.needed) throw new HttpError(400, `${q.slot.role} is already filled`);
  await prisma.$transaction([
    prisma.teamRequest.update({ where: { id: q.id }, data: { status: "ACCEPTED" } }),
    prisma.teamMember.create({ data: { teamId: q.teamId, userId: q.userId, slotId: q.slotId } }),
  ]);
  await ensureTeamRoom(q.teamId, `${q.team.name} (team)`, [q.userId]);
  if (q.team.eventId)
    await prisma.eventParticipant.upsert({ where: { userId_eventId: { userId: q.userId, eventId: q.team.eventId } }, create: { userId: q.userId, eventId: q.team.eventId, status: "GOING" }, update: { status: "GOING" } });
  if (q.kind === "REQUEST") await notify(q.userId, "TEAM_ACCEPTED", `You are in! Welcome to ${q.team.name} as ${q.slot.role}`, `/teams/${q.teamId}`);
  else {
    const u = await prisma.user.findUnique({ where: { id: q.userId } });
    await notify(q.team.leaderId, "TEAM_ACCEPTED", `${u?.name} joined ${q.team.name} as ${q.slot.role}`, `/teams/${q.teamId}`);
  }
  return q;
}

r.post("/team-requests/:id/accept", h(async (req, res) => {
  await decide(req.params.id, req.user!.id, true);
  res.json({ ok: true });
}));
r.post("/team-requests/:id/reject", h(async (req, res) => {
  await decide(req.params.id, req.user!.id, false);
  res.json({ ok: true });
}));

// ---------- Hackathons List ----------
r.get("/hackathons", h(async (_req, res) => {
  const events = await prisma.event.findMany({
    where: {
      status: "APPROVED",
      OR: [{ isHackathon: true }, { kind: "HACKATHON" }],
    },
    orderBy: { startsAt: "asc" },
    include: {
      club: { select: { id: true, name: true, slug: true, logoUrl: true } },
      _count: { select: { participants: true, teams: true } },
    },
  });
  res.json(
    events.map((e) => ({
      id: e.id,
      title: e.title,
      description: e.description,
      startsAt: e.startsAt,
      location: e.location,
      posterUrl: e.posterUrl,
      club: e.club,
      participantsCount: e._count.participants,
      teamsCount: e._count.teams,
      tags: parseJson<string[]>(e.tags, []),
    }))
  );
}));

// ---------- Hackathon Hub ----------
r.get("/hackathons/:eventId/hub", h(async (req, res) => {
  const uid = req.user!.id;
  const event = await prisma.event.findUnique({ where: { id: req.params.eventId }, include: { hostCommunity: true, club: true } });
  if (!event || !event.isHackathon) throw new HttpError(404, "Hackathon not found");
  const teams = (await prisma.team.findMany({ where: { eventId: event.id }, include: teamSummaryInclude })).map(teamSummary);
  const inTeam = new Set(teams.flatMap((t) => t.members.map((m) => m.id)));
  const me = await loadFullUser(uid);
  const mySkills = toMatchProfile(me).skills;

  const pool = await candidatePool(req.user!);
  const participants = await prisma.eventParticipant.findMany({ where: { eventId: event.id } });
  const partMap = new Map(participants.map((p) => [p.userId, p]));
  const myParticipant = partMap.get(uid);

  // Free agents / students looking for teams
  const freeAgents = pool
    .filter((u) => !inTeam.has(u.id))
    .map((u) => {
      const part = partMap.get(u.id);
      return {
        ...toCard(u),
        lookingForTeam: part?.lookingForTeam ?? false,
        teamRole: part?.teamRole ?? null,
        teamBio: part?.teamBio ?? null,
        hasRsvpd: !!part,
      };
    })
    .filter((u) => u.lookingForTeam || u.hasRsvpd || parseJson<string[]>(u.lookingFor, []).includes("HACKATHON"))
    .sort((a, b) => (b.lookingForTeam ? 1 : 0) - (a.lookingForTeam ? 1 : 0))
    .slice(0, 30);

  const announcements = await prisma.post.findMany({ where: { eventId: event.id, removed: false }, include: { author: true, _count: { select: { comments: true } } }, orderBy: { createdAt: "desc" }, take: 5 });

  // Check if current user leads a team in this hackathon with open slots
  const myLedTeams = teams.filter((t) => t.leader.id === uid);

  res.json({
    event: { ...event, tags: parseJson<string[]>(event.tags, []) },
    participants: participants.length,
    myStatus: myParticipant?.status ?? null,
    myLookingForTeam: myParticipant?.lookingForTeam ?? false,
    myTeamRole: myParticipant?.teamRole ?? null,
    myTeamBio: myParticipant?.teamBio ?? null,
    teams: teams.map((t) => ({ ...t, needsMe: t.openSlots.filter((s) => s.skills.some((k) => mySkills.includes(k))).map((s) => s.role) })),
    myTeam: teams.find((t) => t.members.some((m) => m.id === uid)) ?? null,
    myLedTeams,
    lookingForTeam: freeAgents,
    discussion: announcements.map((p) => ({ id: p.id, title: p.title, author: p.anonymous ? null : tinyUser(p.author), comments: p._count.comments, createdAt: p.createdAt })),
  });
}));

// ---------- Toggle Looking For Team (Free Agent) ----------
r.post("/hackathons/:eventId/looking-for-team", h(async (req, res) => {
  const uid = req.user!.id;
  const { lookingForTeam, teamRole, teamBio } = z
    .object({
      lookingForTeam: z.boolean(),
      teamRole: z.string().max(60).optional().nullable(),
      teamBio: z.string().max(300).optional().nullable(),
    })
    .parse(req.body);

  const event = await prisma.event.findUnique({ where: { id: req.params.eventId } });
  if (!event || !event.isHackathon) throw new HttpError(404, "Hackathon not found");

  await prisma.eventParticipant.upsert({
    where: { userId_eventId: { userId: uid, eventId: event.id } },
    create: {
      userId: uid,
      eventId: event.id,
      status: "GOING",
      lookingForTeam,
      teamRole: lookingForTeam ? teamRole : null,
      teamBio: lookingForTeam ? teamBio : null,
    },
    update: {
      lookingForTeam,
      teamRole: lookingForTeam ? teamRole : null,
      teamBio: lookingForTeam ? teamBio : null,
    },
  });

  res.json({ ok: true, lookingForTeam, teamRole, teamBio });
}));

export default r;
