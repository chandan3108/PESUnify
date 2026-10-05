import { Router } from "express";
import { z } from "zod";
import type { User } from "@prisma/client";
import { HttpError, blockedIds, notify, parseJson, prisma } from "../lib.js";
import { canMessage, h, requireAuth } from "../middleware.js";
import { tinyUser } from "../profiles.js";

const r = Router();
r.use(requireAuth);

// ---------- Communities ----------
r.get("/communities", h(async (req, res) => {
  const mine = new Set((await prisma.communityMember.findMany({ where: { userId: req.user!.id } })).map((m) => m.communityId));
  const list = await prisma.community.findMany({ include: { _count: { select: { members: true, posts: true, events: true } } }, orderBy: { name: "asc" } });
  res.json(list.map((c) => ({ ...c, tags: parseJson<string[]>(c.tags, []), joined: mine.has(c.id) })));
}));

r.get("/communities/:slug", h(async (req, res) => {
  const c = await prisma.community.findUnique({
    where: { slug: req.params.slug },
    include: {
      _count: { select: { members: true } },
      members: { include: { user: true }, take: 12 },
      events: { orderBy: { startsAt: "asc" }, include: { _count: { select: { participants: true } } } },
    },
  });
  if (!c) throw new HttpError(404, "Community not found");
  const joined = !!(await prisma.communityMember.findUnique({ where: { userId_communityId: { userId: req.user!.id, communityId: c.id } } }));
  res.json({
    ...c,
    tags: parseJson<string[]>(c.tags, []),
    joined,
    members: c.members.map((m) => ({ ...tinyUser(m.user), role: m.role })),
    events: c.events.map((e) => ({ ...e, tags: parseJson<string[]>(e.tags, []) })),
  });
}));

r.post("/communities/:id/join", h(async (req, res) => {
  await prisma.communityMember.upsert({
    where: { userId_communityId: { userId: req.user!.id, communityId: req.params.id } },
    create: { userId: req.user!.id, communityId: req.params.id }, update: {},
  });
  res.json({ ok: true });
}));

r.post("/communities/:id/leave", h(async (req, res) => {
  await prisma.communityMember.deleteMany({ where: { userId: req.user!.id, communityId: req.params.id } });
  res.json({ ok: true });
}));

// ---------- Posts ----------
function postAuthor(p: { anonymous: boolean; author: User }, viewer: User) {
  // Anonymous posts hide the author publicly, but moderators can always see who posted.
  if (p.anonymous && viewer.role === "STUDENT" && p.author.id !== viewer.id) return null;
  return { ...tinyUser(p.author), anonymous: p.anonymous };
}

r.get("/posts", h(async (req, res) => {
  const { communityId, eventId, type } = req.query as Record<string, string | undefined>;
  const blocked = await blockedIds(req.user!.id);
  const posts = await prisma.post.findMany({
    where: { removed: false, communityId, eventId, type, authorId: { notIn: [...blocked] } },
    include: { author: true, community: true, _count: { select: { comments: true } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  res.json(posts.map((p) => ({
    id: p.id, type: p.type, intent: p.intent, title: p.title, body: p.body, tags: parseJson<string[]>(p.tags, []),
    createdAt: p.createdAt, comments: p._count.comments, author: postAuthor(p, req.user!),
    community: p.community ? { name: p.community.name, slug: p.community.slug, emoji: p.community.emoji } : null, eventId: p.eventId,
  })));
}));

const PostBody = z.object({
  communityId: z.string().optional().nullable(),
  eventId: z.string().optional().nullable(),
  type: z.enum(["DISCUSSION", "LOOKING_FOR", "QUESTION"]),
  intent: z.string().optional().nullable(),
  title: z.string().min(3).max(140),
  body: z.string().min(1).max(4000),
  tags: z.array(z.string()).default([]),
  anonymous: z.boolean().default(false),
});

r.post("/posts", h(async (req, res) => {
  canMessage(req.user!);
  const b = PostBody.parse(req.body);
  if (b.anonymous && b.type !== "QUESTION") throw new HttpError(400, "Anonymous posting is only allowed for questions");
  const p = await prisma.post.create({ data: { ...b, tags: JSON.stringify(b.tags), authorId: req.user!.id } });
  res.json({ id: p.id });
}));

r.get("/posts/:id", h(async (req, res) => {
  const blocked = await blockedIds(req.user!.id);
  const p = await prisma.post.findUnique({
    where: { id: req.params.id },
    include: { author: true, community: true, event: true, comments: { include: { author: true }, orderBy: [{ upvotes: "desc" }, { createdAt: "asc" }] } },
  });
  if (!p || (p.removed && req.user!.role === "STUDENT")) throw new HttpError(404, "Post not found");
  res.json({
    id: p.id, type: p.type, intent: p.intent, title: p.title, body: p.body, tags: parseJson<string[]>(p.tags, []), createdAt: p.createdAt,
    removed: p.removed, author: postAuthor(p, req.user!),
    community: p.community ? { name: p.community.name, slug: p.community.slug, emoji: p.community.emoji } : null,
    event: p.event ? { id: p.event.id, title: p.event.title } : null,
    comments: p.comments.filter((c) => !blocked.has(c.authorId)).map((c) => ({ id: c.id, body: c.body, upvotes: c.upvotes, createdAt: c.createdAt, author: tinyUser(c.author) })),
  });
}));

r.post("/posts/:id/comments", h(async (req, res) => {
  canMessage(req.user!);
  const { body } = z.object({ body: z.string().min(1).max(2000) }).parse(req.body);
  const post = await prisma.post.findUnique({ where: { id: req.params.id } });
  if (!post || post.removed) throw new HttpError(404, "Post not found");
  const c = await prisma.comment.create({ data: { postId: post.id, authorId: req.user!.id, body } });
  if (post.authorId !== req.user!.id)
    await notify(post.authorId, "COMMENT", `${req.user!.name} replied to "${post.title.slice(0, 40)}"`, `/posts/${post.id}`);
  res.json(c);
}));

const upvoted = new Set<string>();
r.post("/comments/:id/upvote", h(async (req, res) => {
  const key = `${req.user!.id}:${req.params.id}`;
  if (upvoted.has(key)) throw new HttpError(409, "Already upvoted");
  upvoted.add(key);
  const c = await prisma.comment.update({ where: { id: req.params.id }, data: { upvotes: { increment: 1 } } });
  res.json(c);
}));

// ---------- Events ----------
r.get("/events", h(async (req, res) => {
  const uid = req.user!.id;
  const events = await prisma.event.findMany({
    orderBy: { startsAt: "asc" },
    include: { hostCommunity: true, participants: true },
  });
  res.json(events.map((e) => ({
    ...e, tags: parseJson<string[]>(e.tags, []),
    interested: e.participants.filter((p) => p.status === "INTERESTED").length,
    going: e.participants.filter((p) => p.status === "GOING").length,
    myStatus: e.participants.find((p) => p.userId === uid)?.status ?? null,
    participants: undefined,
  })));
}));

r.get("/events/:id", h(async (req, res) => {
  const uid = req.user!.id;
  const e = await prisma.event.findUnique({ where: { id: req.params.id }, include: { hostCommunity: true, participants: { include: { user: true } } } });
  if (!e) throw new HttpError(404, "Event not found");
  res.json({
    ...e, tags: parseJson<string[]>(e.tags, []),
    interested: e.participants.filter((p) => p.status === "INTERESTED").length,
    going: e.participants.filter((p) => p.status === "GOING").length,
    myStatus: e.participants.find((p) => p.userId === uid)?.status ?? null,
    attendees: e.participants.slice(0, 12).map((p) => tinyUser(p.user)),
    participants: undefined,
  });
}));

r.post("/events/:id/rsvp", h(async (req, res) => {
  const { status } = z.object({ status: z.enum(["INTERESTED", "GOING"]).nullable() }).parse(req.body);
  const key = { userId_eventId: { userId: req.user!.id, eventId: req.params.id } };
  if (!status) await prisma.eventParticipant.deleteMany({ where: { userId: req.user!.id, eventId: req.params.id } });
  else await prisma.eventParticipant.upsert({ where: key, create: { userId: req.user!.id, eventId: req.params.id, status }, update: { status } });
  res.json({ ok: true });
}));

const EventBody = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(2000),
  startsAt: z.string(),
  location: z.string().min(2),
  hostCommunityId: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
  capacity: z.number().int().positive().optional().nullable(),
});

r.post("/events", h(async (req, res) => {
  const b = EventBody.parse(req.body);
  const e = await prisma.event.create({ data: { ...b, startsAt: new Date(b.startsAt), tags: JSON.stringify(b.tags) } });
  // Distribute to students whose interests overlap the event tags
  if (b.tags.length) {
    const interested = await prisma.user.findMany({ where: { id: { not: req.user!.id }, interests: { some: { tag: { name: { in: b.tags } } } } }, select: { id: true }, take: 200 });
    for (const u of interested) await notify(u.id, "EVENT", `New event for you: ${b.title}`, `/events/${e.id}`);
  }
  res.json({ id: e.id });
}));

export default r;
