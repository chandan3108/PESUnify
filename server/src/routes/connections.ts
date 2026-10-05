import { Router } from "express";
import { z } from "zod";
import { HttpError, blockedIds, notify, prisma } from "../lib.js";
import { h, requireAuth, canMessage } from "../middleware.js";
import { fullUserInclude, toCard } from "../profiles.js";
import { CONNECTION_REASONS, REPORT_CATEGORIES } from "../taxonomy.js";
import { ensureDmRoom } from "./chat.js";

const r = Router();
r.use(requireAuth);

export const DAILY_REQUEST_LIMIT = 20;

r.get("/connections", h(async (req, res) => {
  const uid = req.user!.id;
  const inc = { from: { include: fullUserInclude }, to: { include: fullUserInclude } };
  const [incoming, outgoing, accepted] = await Promise.all([
    prisma.connection.findMany({ where: { toId: uid, status: "PENDING" }, include: inc, orderBy: { createdAt: "desc" } }),
    prisma.connection.findMany({ where: { fromId: uid, status: { in: ["PENDING", "IGNORED"] } }, include: inc, orderBy: { createdAt: "desc" } }),
    prisma.connection.findMany({ where: { status: "ACCEPTED", OR: [{ fromId: uid }, { toId: uid }] }, include: inc, orderBy: { createdAt: "desc" } }),
  ]);
  const blocked = await blockedIds(uid);
  res.json({
    // "IGNORED" is shown to the sender as still pending — they never learn they were ignored.
    incoming: incoming.filter((c) => !blocked.has(c.fromId)).map((c) => ({ id: c.id, reason: c.reason, message: c.message, createdAt: c.createdAt, user: toCard(c.from) })),
    outgoing: outgoing.map((c) => ({ id: c.id, reason: c.reason, createdAt: c.createdAt, user: toCard(c.to) })),
    connected: accepted.map((c) => ({ id: c.id, since: c.createdAt, user: toCard(c.fromId === uid ? c.to : c.from) })),
    limit: { perDay: DAILY_REQUEST_LIMIT, usedToday: await usedToday(uid) },
  });
}));

async function usedToday(uid: string) {
  return prisma.connection.count({ where: { fromId: uid, createdAt: { gte: new Date(Date.now() - 24 * 3600_000) } } });
}

const ConnBody = z.object({
  toId: z.string(),
  reason: z.enum(CONNECTION_REASONS),
  message: z.string().max(300).optional(),
});

r.post("/connections", h(async (req, res) => {
  const me = req.user!;
  canMessage(me);
  const b = ConnBody.parse(req.body);
  if (b.toId === me.id) throw new HttpError(400, "You can't connect with yourself");
  const blocked = await blockedIds(me.id);
  if (blocked.has(b.toId)) throw new HttpError(403, "You can't connect with this user");
  const target = await prisma.user.findUnique({ where: { id: b.toId }, include: { memberships: true } });
  if (!target || !target.verified) throw new HttpError(404, "User not found");

  if ((await usedToday(me.id)) >= DAILY_REQUEST_LIMIT)
    throw new HttpError(429, `Daily limit reached: max ${DAILY_REQUEST_LIMIT} new connection requests per day. This protects everyone from spam.`);

  if (target.safeMode || target.visibility === "PRIVATE") {
    const mine = new Set((await prisma.communityMember.findMany({ where: { userId: me.id } })).map((m) => m.communityId));
    if (!target.memberships.some((m) => mine.has(m.communityId)))
      throw new HttpError(403, `${target.name.split(" ")[0]} has Safe Mode on — only students in a shared community can send requests.`);
  }

  const existing = await prisma.connection.findFirst({
    where: { OR: [{ fromId: me.id, toId: b.toId }, { fromId: b.toId, toId: me.id }] },
  });
  if (existing?.status === "ACCEPTED") throw new HttpError(409, "Already connected");
  if (existing && existing.fromId === b.toId && existing.status === "PENDING")
    throw new HttpError(409, "They already sent you a request — check your Connections page");
  if (existing) throw new HttpError(409, "Request already sent");

  const conn = await prisma.connection.create({ data: { fromId: me.id, toId: b.toId, reason: b.reason, message: b.message } });
  await notify(b.toId, "CONNECTION_REQUEST", `${me.name} wants to connect (${b.reason.replace("_", " ").toLowerCase()})`, "/connections");
  res.json(conn);
}));

async function ownIncoming(id: string, uid: string) {
  const c = await prisma.connection.findUnique({ where: { id } });
  if (!c || c.toId !== uid) throw new HttpError(404, "Request not found");
  return c;
}

r.post("/connections/:id/accept", h(async (req, res) => {
  const c = await ownIncoming(req.params.id, req.user!.id);
  await prisma.connection.update({ where: { id: c.id }, data: { status: "ACCEPTED" } });
  const room = await ensureDmRoom(c.fromId, c.toId);
  await notify(c.fromId, "CONNECTION_ACCEPTED", `${req.user!.name} accepted your connection request 🎉`, `/chat/${room.id}`);
  res.json({ ok: true, roomId: room.id });
}));

r.post("/connections/:id/ignore", h(async (req, res) => {
  const c = await ownIncoming(req.params.id, req.user!.id);
  await prisma.connection.update({ where: { id: c.id }, data: { status: "IGNORED" } });
  res.json({ ok: true });
}));

r.delete("/connections/:id", h(async (req, res) => {
  const c = await prisma.connection.findUnique({ where: { id: req.params.id } });
  if (!c || (c.fromId !== req.user!.id && c.toId !== req.user!.id)) throw new HttpError(404, "Not found");
  await prisma.connection.delete({ where: { id: c.id } });
  res.json({ ok: true });
}));

// ---------- Blocking ----------
r.get("/blocks", h(async (req, res) => {
  const rows = await prisma.block.findMany({ where: { blockerId: req.user!.id }, include: { blocked: true } });
  res.json(rows.map((b) => ({ id: b.blockedId, name: b.blocked.name, avatarColor: b.blocked.avatarColor, at: b.createdAt })));
}));

r.post("/blocks/:userId", h(async (req, res) => {
  const me = req.user!.id;
  const other = req.params.userId;
  if (me === other) throw new HttpError(400, "Can't block yourself");
  await prisma.block.upsert({ where: { blockerId_blockedId: { blockerId: me, blockedId: other } }, create: { blockerId: me, blockedId: other }, update: {} });
  // Sever every link: connections, pending requests, team invites
  await prisma.connection.deleteMany({ where: { OR: [{ fromId: me, toId: other }, { fromId: other, toId: me }] } });
  res.json({ ok: true });
}));

r.delete("/blocks/:userId", h(async (req, res) => {
  await prisma.block.deleteMany({ where: { blockerId: req.user!.id, blockedId: req.params.userId } });
  res.json({ ok: true });
}));

// ---------- Reports ----------
const ReportBody = z.object({
  targetUserId: z.string().optional(),
  targetPostId: z.string().optional(),
  targetMessageId: z.string().optional(),
  category: z.enum(REPORT_CATEGORIES),
  details: z.string().max(1000).optional(),
  alsoBlock: z.boolean().optional(),
});

r.post("/reports", h(async (req, res) => {
  const b = ReportBody.parse(req.body);
  let targetUserId = b.targetUserId;
  if (!targetUserId && b.targetPostId) targetUserId = (await prisma.post.findUnique({ where: { id: b.targetPostId } }))?.authorId;
  if (!targetUserId && b.targetMessageId) targetUserId = (await prisma.message.findUnique({ where: { id: b.targetMessageId } }))?.senderId;
  if (!targetUserId) throw new HttpError(400, "Nothing to report");

  const rep = await prisma.report.create({
    data: { reporterId: req.user!.id, targetUserId, targetPostId: b.targetPostId, targetMessageId: b.targetMessageId, category: b.category, details: b.details },
  });
  if (b.alsoBlock && targetUserId !== req.user!.id) {
    await prisma.block.upsert({ where: { blockerId_blockedId: { blockerId: req.user!.id, blockedId: targetUserId } }, create: { blockerId: req.user!.id, blockedId: targetUserId }, update: {} });
    await prisma.connection.deleteMany({ where: { OR: [{ fromId: req.user!.id, toId: targetUserId }, { fromId: targetUserId, toId: req.user!.id }] } });
  }
  const mods = await prisma.user.findMany({ where: { role: { in: ["ADMIN", "MODERATOR"] } } });
  for (const m of mods) await notify(m.id, "REPORT", `New ${b.category.toLowerCase().replace("_", " ")} report`, "/admin");
  res.json({ ok: true, id: rep.id });
}));

export default r;
