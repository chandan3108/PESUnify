import { Router } from "express";
import { z } from "zod";
import { HttpError, blockedIds, parseJson, prisma } from "../lib.js";
import { h, requireAuth } from "../middleware.js";
import { candidatePool, fullUserInclude, loadFullUser, publicProfile, toCandidate, toCard, toMatchProfile } from "../profiles.js";
import { matchScore } from "../engine/matchScore.js";
import { parseIntent } from "../engine/intentParser.js";
import { rankBySkills } from "../engine/teamMatcher.js";
import { teamSummaryInclude, teamSummary } from "./teams.js";

const r = Router();
r.use(requireAuth);

// ---------- Profile ----------
// ---------- Profile ----------
const InterestItem = z.union([
  z.string().transform((name) => ({ name, level: 1, audience: "EVERYONE", audienceYears: [] as string[], audienceSameDept: false })),
  z.object({
    name: z.string(),
    level: z.number().int().min(1).max(3).default(1),
    audience: z.enum(["EVERYONE", "CONNECTIONS", "SAME_YEAR", "SPECIFIC_YEARS", "SAME_DEPT", "CUSTOM", "ONLY_ME"]).default("EVERYONE"),
    audienceYears: z.array(z.string()).default([]),
    audienceSameDept: z.boolean().default(false),
  }),
]);

const SkillItem = z.union([
  z.object({ name: z.string(), level: z.number().int().min(1).max(3) }).transform((s) => ({ ...s, audience: "EVERYONE", audienceYears: [] as string[], audienceSameDept: false })),
  z.object({
    name: z.string(),
    level: z.number().int().min(1).max(3).default(1),
    audience: z.enum(["EVERYONE", "CONNECTIONS", "SAME_YEAR", "SPECIFIC_YEARS", "SAME_DEPT", "CUSTOM", "ONLY_ME"]).default("EVERYONE"),
    audienceYears: z.array(z.string()).default([]),
    audienceSameDept: z.boolean().default(false),
  }),
]);

const ProfileBody = z.object({
  name: z.string().min(2).max(60).optional(),
  username: z.string().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores").optional().nullable(),
  namePrivacy: z.enum(["REAL_NAME", "USERNAME", "CONNECTIONS_ONLY"]).optional(),
  bio: z.string().max(280).optional(),
  avatarColor: z.string().max(30).optional(),
  interests: z.array(InterestItem).max(30),
  skills: z.array(SkillItem).max(30),
  lookingFor: z.array(z.string()).max(12),
});

r.put("/me/profile", h(async (req, res) => {
  const b = ProfileBody.parse(req.body);
  const uid = req.user!.id;
  const allNames = [...b.interests.map((i) => i.name.trim()), ...b.skills.map((s) => s.name.trim())];
  let tags = await prisma.tag.findMany({ where: { name: { in: allNames } } });

  // Auto-create any custom tags that don't exist yet
  for (const item of b.interests) {
    const trimmed = item.name.trim();
    if (!tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase() && t.kind === "INTEREST")) {
      const created = await prisma.tag.create({
        data: { name: trimmed, kind: "INTEREST" },
      });
      tags.push(created);
    }
  }

  for (const item of b.skills) {
    const trimmed = item.name.trim();
    if (!tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase() && t.kind === "SKILL")) {
      const created = await prisma.tag.create({
        data: { name: trimmed, kind: "SKILL" },
      });
      tags.push(created);
    }
  }

  const byName = (name: string, kind: string) =>
    tags.find((t) => t.name.toLowerCase() === name.trim().toLowerCase() && t.kind === kind);

  let usernameToSet: string | null | undefined = undefined;
  if (b.username !== undefined) {
    if (b.username) {
      const clean = b.username.toLowerCase().replace(/^@/, "");
      const existing = await prisma.user.findFirst({
        where: { username: clean, id: { not: uid } },
      });
      if (existing) {
        throw new HttpError(400, "Username is already claimed by another student");
      }
      usernameToSet = clean;
    } else {
      usernameToSet = null;
    }
  }

  await prisma.$transaction([
    prisma.userInterest.deleteMany({ where: { userId: uid } }),
    prisma.userSkill.deleteMany({ where: { userId: uid } }),
    prisma.userInterest.createMany({
      data: b.interests
        .map((i) => ({ i, t: byName(i.name, "INTEREST") }))
        .filter((x) => x.t)
        .map(({ i, t }) => ({
          userId: uid,
          tagId: t!.id,
          level: i.level,
          audience: i.audience,
          audienceYears: JSON.stringify(i.audienceYears),
          audienceSameDept: i.audienceSameDept ?? false,
        })),
    }),
    prisma.userSkill.createMany({
      data: b.skills
        .map((s) => ({ s, t: byName(s.name, "SKILL") }))
        .filter((x) => x.t)
        .map(({ s, t }) => ({
          userId: uid,
          tagId: t!.id,
          level: s.level,
          audience: s.audience,
          audienceYears: JSON.stringify(s.audienceYears),
          audienceSameDept: s.audienceSameDept ?? false,
        })),
    }),
    prisma.user.update({
      where: { id: uid },
      data: {
        ...(b.name ? { name: b.name } : {}),
        ...(usernameToSet !== undefined ? { username: usernameToSet } : {}),
        ...(b.namePrivacy ? { namePrivacy: b.namePrivacy } : {}),
        ...(b.avatarColor ? { avatarColor: b.avatarColor } : {}),
        bio: b.bio,
        lookingFor: JSON.stringify(b.lookingFor),
        onboarded: true,
      },
    }),
  ]);
  res.json({ ok: true });
}));

const PrivacyBody = z.object({
  visibility: z.enum(["VERIFIED", "COMMUNITIES", "CONNECTIONS", "PRIVATE"]),
  safeMode: z.boolean(),
  crossCampus: z.boolean(),
  contactLinks: z.record(z.string().max(120)),
});

r.put("/me/privacy", h(async (req, res) => {
  const b = PrivacyBody.parse(req.body);
  await prisma.user.update({
    where: { id: req.user!.id },
    data: { visibility: b.visibility, safeMode: b.safeMode, crossCampus: b.crossCampus, contactLinks: JSON.stringify(b.contactLinks) },
  });
  res.json({ ok: true });
}));

r.get("/users/:id", h(async (req, res) => {
  const viewer = req.user!;
  const blocked = await blockedIds(viewer.id);
  const iBlocked = await prisma.block.findUnique({ where: { blockerId_blockedId: { blockerId: viewer.id, blockedId: req.params.id } } });
  if (blocked.has(req.params.id) && !iBlocked && viewer.role === "STUDENT") throw new HttpError(404, "User not found");
  const target = await prisma.user.findUnique({ where: { id: req.params.id }, include: fullUserInclude });
  if (!target) throw new HttpError(404, "User not found");

  const profile = await publicProfile(viewer, target);
  const me = await loadFullUser(viewer.id);
  const conn = await prisma.connection.findFirst({
    where: { OR: [{ fromId: viewer.id, toId: target.id }, { fromId: target.id, toId: viewer.id }] },
    orderBy: { createdAt: "desc" },
  });
  const connected = conn?.status === "ACCEPTED";
  const match = viewer.id !== target.id ? matchScore(toMatchProfile(me), toMatchProfile(target, me, connected)) : null;

  let connection: string = "NONE";
  if (conn?.status === "ACCEPTED") connection = "CONNECTED";
  else if (conn?.status === "PENDING") connection = conn.fromId === viewer.id ? "PENDING_OUT" : "PENDING_IN";
  else if (conn?.status === "IGNORED" && conn.fromId === viewer.id) connection = "PENDING_OUT"; // silently ignored

  const [contributions, collaborations] = await Promise.all([
    prisma.resource.count({ where: { uploaderId: target.id } }).then(async (n) => n + (await prisma.comment.count({ where: { authorId: target.id } }))),
    prisma.teamMember.count({ where: { userId: target.id } }),
  ]);

  res.json({
    profile,
    match: profile.limited ? null : match,
    connection,
    connectionId: conn?.id,
    blockedByMe: !!iBlocked,
    stats: { contributions, collaborations },
  });
}));

// ---------- Discovery ----------
r.get("/discover/matches", h(async (req, res) => {
  const limit = Number(req.query.limit ?? 12);
  const fullMe = await loadFullUser(req.user!.id);
  const me = toMatchProfile(fullMe);
  const pool = await candidatePool(req.user!, { excludeConnected: true });
  const pending = await prisma.connection.findMany({ where: { fromId: req.user!.id, status: { in: ["PENDING", "IGNORED"] } } });
  const pendingIds = new Set(pending.map((p) => p.toId));
  const results = pool
    .map((u) => ({
      user: toCard(u, req.user!, false),
      ...matchScore(me, toMatchProfile(u, fullMe, false)),
      requested: pendingIds.has(u.id),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  res.json(results);
}));

r.get("/discover/people", h(async (req, res) => {
  const { interest, skill, lookingFor, q } = req.query as Record<string, string | undefined>;
  const fullMe = await loadFullUser(req.user!.id);
  const me = toMatchProfile(fullMe);
  const pool = await candidatePool(req.user!);
  const results = pool
    .filter((u) => {
      const p = toMatchProfile(u, fullMe, false);
      if (interest && !p.interests.includes(interest)) return false;
      if (skill && !p.skills.includes(skill)) return false;
      if (lookingFor && !p.lookingFor.includes(lookingFor)) return false;
      if (q) {
        const query = q.toLowerCase();
        const matchesName = u.name.toLowerCase().includes(query);
        const matchesInterest = p.interests.some((i) => i.toLowerCase().includes(query));
        const matchesSkill = p.skills.some((s) => s.toLowerCase().includes(query));
        if (!matchesName && !matchesInterest && !matchesSkill) return false;
      }
      return true;
    })
    .map((u) => ({ user: toCard(u, req.user!, false), ...matchScore(me, toMatchProfile(u, fullMe, false)) }))
    .sort((a, b) => b.score - a.score);
  res.json(results);
}));

/** "Find Your People" — one intent → people + teams + communities + events + resources */
r.post("/discover/find", h(async (req, res) => {
  const { query } = z.object({ query: z.string().min(3).max(400) }).parse(req.body);
  const parsed = await parseIntent(query);
  const meFull = await loadFullUser(req.user!.id);
  const me = toMatchProfile(meFull);
  const have = [...new Set([...parsed.have, ...(parsed.have.length ? [] : me.skills)])];
  const domain = parsed.domains.length ? parsed.domains : me.interests;

  const pool = await candidatePool(req.user!);
  const byId = new Map(pool.map((u) => [u.id, u]));

  // People: complementary skills if a need exists, else interest similarity
  let people: any[];
  if (parsed.need.length) {
    people = rankBySkills(pool.map(toCandidate), parsed.need, domain, have)
      .slice(0, 12)
      .map((s) => ({ user: toCard(byId.get(s.candidateId)!), fit: s.fit, matchedSkills: s.matchedSkills, reasons: s.reasons }));
  } else {
    const target = { ...me, interests: domain, lookingFor: parsed.goals };
    people = pool
      .map((u) => ({ u, m: matchScore(target, toMatchProfile(u)) }))
      .filter((x) => x.m.shared.interests.length > 0)
      .sort((a, b) => b.m.score - a.m.score)
      .slice(0, 12)
      .map(({ u, m }) => ({ user: toCard(u), fit: m.score, matchedSkills: [], reasons: m.reasons }));
  }

  // Group people by the needed skill they bring (e.g. "4 artists")
  const groups: Record<string, number> = {};
  for (const s of parsed.need) groups[s] = pool.filter((u) => u.skills.some((k) => k.tag.name === s)).length;

  // Teams that need skills I have (or match the domain)
  const teams = await prisma.team.findMany({ include: teamSummaryInclude });
  const teamResults = teams
    .map(teamSummary)
    .filter((t) => t.leader.id !== req.user!.id && t.openSlots.length > 0)
    .map((t) => {
      const needsMe = t.openSlots.filter((s) => s.skills.some((k) => have.includes(k)));
      const domainHit = t.tags.filter((x) => domain.includes(x)).length;
      return { ...t, needsMe: needsMe.map((s) => s.role), rank: needsMe.length * 2 + domainHit };
    })
    .filter((t) => t.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 6);

  const terms = [...domain, ...parsed.keywords];
  const communities = (await prisma.community.findMany({ include: { _count: { select: { members: true } } } }))
    .map((c) => ({ ...c, tags: parseJson<string[]>(c.tags, []) }))
    .filter((c) => c.tags.some((t) => terms.includes(t)))
    .slice(0, 6);

  const events = (await prisma.event.findMany({ where: { startsAt: { gte: new Date(Date.now() - 86400000) } }, orderBy: { startsAt: "asc" }, include: { _count: { select: { participants: true } } } }))
    .map((e) => ({ ...e, tags: parseJson<string[]>(e.tags, []) }))
    .filter((e) => e.tags.some((t) => terms.includes(t)))
    .slice(0, 6);

  const resWhere = [
    ...parsed.subjects.map((s) => ({ subject: s })),
    ...communities.map((c) => ({ communityId: c.id })),
  ];
  const resources = resWhere.length
    ? await prisma.resource.findMany({ where: { OR: resWhere }, include: { ratings: true }, take: 8 })
    : [];

  res.json({
    parsed: { ...parsed, have },
    groups,
    people,
    teams: teamResults,
    communities,
    events,
    resources: resources.map((x) => ({ ...x, avg: avg(x.ratings.map((r) => r.stars)), ratingCount: x.ratings.length })),
  });
}));

export const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : 0);

// ---------- Global search ----------
r.get("/search", h(async (req, res) => {
  const q = String(req.query.q ?? "").trim();
  if (q.length < 2) return res.json({ people: [], communities: [], events: [], teams: [], resources: [], posts: [] });
  const ql = q.toLowerCase();
  const pool = await candidatePool(req.user!);
  const people = pool
    .filter((u) => u.name.toLowerCase().includes(ql) || u.skills.some((s) => s.tag.name.toLowerCase().includes(ql)) || u.interests.some((i) => i.tag.name.toLowerCase().includes(ql)))
    .slice(0, 10)
    .map(toCard);
  const like = { contains: q };
  const [communities, events, teams, resources, posts] = await Promise.all([
    prisma.community.findMany({ where: { OR: [{ name: like }, { description: like }, { tags: like }] }, take: 6 }),
    prisma.event.findMany({ where: { OR: [{ title: like }, { description: like }, { tags: like }] }, take: 6 }),
    prisma.team.findMany({ where: { OR: [{ name: like }, { project: like }, { description: like }, { slots: { some: { skills: like } } }] }, include: teamSummaryInclude, take: 6 }),
    prisma.resource.findMany({ where: { OR: [{ title: like }, { subject: like }, { description: like }] }, take: 8 }),
    prisma.post.findMany({ where: { removed: false, OR: [{ title: like }, { body: like }] }, take: 8, include: { community: true } }),
  ]);
  res.json({ people, communities, events, teams: teams.map(teamSummary), resources, posts: posts.map((p) => ({ id: p.id, title: p.title, type: p.type, community: p.community?.name, communitySlug: p.community?.slug, eventId: p.eventId })) });
}));

// ---------- Dashboard ----------
r.get("/dashboard", h(async (req, res) => {
  const meFull = await loadFullUser(req.user!.id);
  const me = toMatchProfile(meFull);
  const pool = await candidatePool(req.user!, { excludeConnected: true });
  const pending = new Set((await prisma.connection.findMany({ where: { fromId: me.id } })).map((c) => c.toId));
  const matches = pool
    .filter((u) => !pending.has(u.id))
    .map((u) => ({ user: toCard(u), ...matchScore(me, toMatchProfile(u)) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const teams = (await prisma.team.findMany({ include: teamSummaryInclude }))
    .map(teamSummary)
    .filter((t) => !t.members.some((m) => m.id === me.id))
    .map((t) => ({ ...t, needsMe: t.openSlots.filter((s) => s.skills.some((k) => me.skills.includes(k))).map((s) => s.role) }))
    .filter((t) => t.needsMe.length)
    .slice(0, 3);

  const events = (await prisma.event.findMany({
    where: {
      startsAt: { gte: new Date(Date.now() - 3600_000) },
      clubId: { not: null },
      kind: { in: ["OFFICIAL", "RECRUITMENT", "HACKATHON", "CAMPUS"] },
      status: "APPROVED",
    },
    orderBy: { startsAt: "asc" },
    include: {
      club: { select: { id: true, name: true, slug: true, logoUrl: true, accentColor: true } },
      hostCommunity: true,
      _count: { select: { participants: true } },
    },
  }))
    .map((e) => ({ ...e, tags: parseJson<string[]>(e.tags, []) }))
    .slice(0, 3);

  const resources = await prisma.resource.findMany({
    where: { OR: [{ department: meFull.department, semester: { lte: meFull.semester } }, { communityId: { in: meFull.memberships.map((m) => m.communityId) } }] },
    orderBy: { createdAt: "desc" }, take: 3, include: { ratings: true },
  });

  const hackathon = await prisma.event.findFirst({ where: { isHackathon: true }, include: { teams: { include: teamSummaryInclude }, _count: { select: { participants: true } } } });

  res.json({
    matches,
    teams,
    events,
    resources: resources.map((x) => ({ ...x, avg: avg(x.ratings.map((r) => r.stars)) })),
    communities: meFull.memberships.map((m) => m.community),
    hackathon: hackathon && {
      id: hackathon.id, title: hackathon.title, participants: hackathon._count.participants,
      teamsNeedingMe: hackathon.teams.map(teamSummary).filter((t) => t.openSlots.some((s) => s.skills.some((k) => me.skills.includes(k)))).length,
    },
  });
}));

export default r;
