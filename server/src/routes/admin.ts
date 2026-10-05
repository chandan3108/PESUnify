import { Router } from "express";
import { z } from "zod";
import { HttpError, getIo, notify, prisma } from "../lib.js";
import { h, requireAuth, requireRole } from "../middleware.js";
import { tinyUser } from "../profiles.js";
import { escalate, LADDER } from "../engine/moderation.js";

const r = Router();
r.use(requireAuth);

// ---------- Notifications (all users) ----------
r.get("/notifications", h(async (req, res) => {
  const list = await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: "desc" }, take: 40 });
  res.json(list);
}));

r.post("/notifications/read", h(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user!.id, read: false }, data: { read: true } });
  res.json({ ok: true });
}));

// ---------- Admin / Moderation ----------
const admin = Router();
admin.use(requireRole("ADMIN", "MODERATOR"));

admin.get("/stats", h(async (_req, res) => {
  const [openReports, users, restricted, suspended, banned, spam, removedPosts, actions] = await Promise.all([
    prisma.report.count({ where: { status: "OPEN" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.user.count({ where: { status: "MSG_RESTRICTED" } }),
    prisma.user.count({ where: { status: "SUSPENDED" } }),
    prisma.user.count({ where: { status: "BANNED" } }),
    prisma.report.count({ where: { category: "SPAM" } }),
    prisma.post.count({ where: { removed: true } }),
    prisma.moderationAction.count(),
  ]);
  res.json({ openReports, users, restricted, suspended, banned, spam, removedPosts, actions, ladder: LADDER });
}));

admin.get("/reports", h(async (req, res) => {
  const status = (req.query.status as string) ?? "OPEN";
  const reports = await prisma.report.findMany({
    where: { status },
    include: { reporter: true, targetUser: true },
    orderBy: { createdAt: "desc" },
  });
  const out = await Promise.all(reports.map(async (rp) => {
    const post = rp.targetPostId ? await prisma.post.findUnique({ where: { id: rp.targetPostId } }) : null;
    const message = rp.targetMessageId ? await prisma.message.findUnique({ where: { id: rp.targetMessageId } }) : null;
    const priorReports = rp.targetUserId ? await prisma.report.count({ where: { targetUserId: rp.targetUserId } }) : 0;
    // Recent messages from the reported user to the reporter — context for the moderator
    const context = rp.targetUserId
      ? await prisma.message.findMany({
          where: { senderId: rp.targetUserId, room: { members: { some: { userId: rp.reporterId } } } },
          orderBy: { createdAt: "desc" }, take: 3,
        })
      : [];
    return {
      id: rp.id, category: rp.category, details: rp.details, status: rp.status, createdAt: rp.createdAt,
      reporter: tinyUser(rp.reporter),
      target: rp.targetUser ? { ...tinyUser(rp.targetUser), status: rp.targetUser.status, strikeCount: rp.targetUser.strikeCount, statusUntil: rp.targetUser.statusUntil } : null,
      post: post ? { id: post.id, title: post.title, body: post.body, removed: post.removed, anonymous: post.anonymous } : null,
      message: message ? { body: message.body } : null,
      context: context.map((m) => m.body),
      priorReports,
      nextStep: rp.targetUser ? escalate(rp.targetUser.strikeCount + 1).label : null,
    };
  }));
  res.json(out);
}));

const ActionBody = z.object({
  targetUserId: z.string(),
  action: z.enum(["STRIKE", "RESTRICT", "SUSPEND", "BAN", "LIFT"]),
  reason: z.string().min(3).max(300),
  reportId: z.string().optional(),
  removePostId: z.string().optional(),
});

admin.post("/actions", h(async (req, res) => {
  const b = ActionBody.parse(req.body);
  const target = await prisma.user.findUnique({ where: { id: b.targetUserId } });
  if (!target) throw new HttpError(404, "User not found");
  if (target.role !== "STUDENT") throw new HttpError(400, "Can't action staff accounts");

  let strikeCount = target.strikeCount;
  let action: string, status: string, hours: number | null, label: string;
  if (b.action === "STRIKE") {
    strikeCount += 1;
    const e = escalate(strikeCount);
    ({ action, status, durationHours: hours, label } = e);
  } else if (b.action === "LIFT") {
    action = "LIFT"; status = "ACTIVE"; hours = null; label = "Restrictions lifted";
  } else {
    const e = LADDER.find((l) => l.action === b.action)!;
    ({ action, status, durationHours: hours, label } = e);
    strikeCount = Math.max(strikeCount + 1, LADDER.indexOf(e) + 1);
  }
  const until = hours ? new Date(Date.now() + hours * 3600_000) : null;

  await prisma.user.update({ where: { id: target.id }, data: { status, statusUntil: until, strikeCount } });
  await prisma.moderationAction.create({ data: { moderatorId: req.user!.id, targetUserId: target.id, action, reason: b.reason, expiresAt: until } });
  if (b.reportId) await prisma.report.update({ where: { id: b.reportId }, data: { status: "ACTIONED" } });
  // Close other open reports about the same user too
  await prisma.report.updateMany({ where: { targetUserId: target.id, status: "OPEN" }, data: { status: "ACTIONED" } });
  if (b.removePostId) await prisma.post.update({ where: { id: b.removePostId }, data: { removed: true } });

  const io = getIo();
  if (status === "SUSPENDED" || status === "BANNED") {
    io?.to(`user:${target.id}`).emit("force_logout", { reason: `${label}: ${b.reason}` });
  } else if (action !== "LIFT") {
    await notify(target.id, "WARNING", `⚠️ Community guideline ${label.toLowerCase()}: ${b.reason}`, "/settings");
  }
  res.json({ ok: true, applied: label, strikeCount, until });
}));

admin.post("/reports/:id/dismiss", h(async (req, res) => {
  await prisma.report.update({ where: { id: req.params.id }, data: { status: "DISMISSED" } });
  res.json({ ok: true });
}));

admin.post("/posts/:id/remove", h(async (req, res) => {
  await prisma.post.update({ where: { id: req.params.id }, data: { removed: true } });
  res.json({ ok: true });
}));

admin.get("/actions", h(async (_req, res) => {
  const list = await prisma.moderationAction.findMany({ include: { moderator: true, target: true }, orderBy: { createdAt: "desc" }, take: 50 });
  res.json(list.map((a) => ({ id: a.id, action: a.action, reason: a.reason, expiresAt: a.expiresAt, createdAt: a.createdAt, moderator: tinyUser(a.moderator), target: tinyUser(a.target) })));
}));

admin.get("/users", h(async (_req, res) => {
  const users = await prisma.user.findMany({ where: { role: "STUDENT", OR: [{ status: { not: "ACTIVE" } }, { strikeCount: { gt: 0 } }] }, orderBy: { strikeCount: "desc" } });
  res.json(users.map((u) => ({ ...tinyUser(u), status: u.status, statusUntil: u.statusUntil, strikeCount: u.strikeCount })));
}));

r.use("/admin", admin);

export default r;
