import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { z } from "zod";
import { HttpError, prisma } from "../lib.js";
import { h, requireAuth } from "../middleware.js";
import { tinyUser } from "../profiles.js";
import { avg } from "./people.js";

const r = Router();
r.use(requireAuth);

export const UPLOAD_DIR = path.resolve("uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`),
  }),
  limits: { fileSize: 15 * 1024 * 1024 },
});

r.get("/resources/tree", h(async (_req, res) => {
  const rows = await prisma.resource.findMany({ select: { department: true, semester: true, subject: true, unit: true, communityId: true } });
  const tree: Record<string, Record<string, Record<string, Record<string, number>>>> = {};
  for (const x of rows) {
    if (!x.department || !x.subject) continue;
    const d = (tree[x.department] ??= {});
    const s = (d[`Semester ${x.semester}`] ??= {});
    const sub = (s[x.subject] ??= {});
    sub[x.unit ?? "General"] = (sub[x.unit ?? "General"] ?? 0) + 1;
  }
  const communities = await prisma.community.findMany({ where: { resources: { some: {} } }, include: { _count: { select: { resources: true } } } });
  res.json({ academic: tree, communities: communities.map((c) => ({ id: c.id, name: c.name, emoji: c.emoji, count: c._count.resources })) });
}));

r.get("/resources", h(async (req, res) => {
  const { department, semester, subject, unit, communityId, q } = req.query as Record<string, string | undefined>;
  const list = await prisma.resource.findMany({
    where: {
      department, subject, unit, communityId,
      semester: semester ? Number(semester) : undefined,
      ...(q ? { OR: [{ title: { contains: q } }, { description: { contains: q } }, { subject: { contains: q } }] } : {}),
    },
    include: { ratings: true, uploader: true, community: true },
    orderBy: { createdAt: "desc" },
  });
  const uid = req.user!.id;
  const out = list.map((x) => {
    const flags: Record<string, number> = {};
    for (const rt of x.ratings) if (rt.flag) flags[rt.flag] = (flags[rt.flag] ?? 0) + 1;
    const mine = x.ratings.find((rt) => rt.userId === uid);
    return {
      id: x.id, title: x.title, kind: x.kind, description: x.description, department: x.department, semester: x.semester,
      subject: x.subject, unit: x.unit, url: x.url, file: x.filePath ? `/uploads/${x.filePath}` : null,
      community: x.community ? { name: x.community.name, emoji: x.community.emoji } : null,
      uploader: tinyUser(x.uploader), createdAt: x.createdAt,
      avg: avg(x.ratings.map((rt) => rt.stars)), ratingCount: x.ratings.length,
      usefulCount: x.ratings.filter((rt) => rt.stars >= 4).length,
      flags, myRating: mine ? { stars: mine.stars, flag: mine.flag } : null,
    };
  });
  // Self-cleaning: heavily flagged resources sink to the bottom
  out.sort((a, b) => {
    const fa = Object.values(a.flags).reduce((s, n) => s + n, 0);
    const fb = Object.values(b.flags).reduce((s, n) => s + n, 0);
    return fa - fb || b.avg - a.avg;
  });
  res.json(out);
}));

const ResourceBody = z.object({
  title: z.string().min(3).max(140),
  kind: z.enum(["NOTES", "PDF", "SLIDES", "PYQ", "LINK", "CHEATSHEET", "VIDEO"]),
  description: z.string().max(1000).default(""),
  department: z.string().optional(),
  semester: z.coerce.number().int().min(1).max(8).optional(),
  subject: z.string().optional(),
  unit: z.string().optional(),
  communityId: z.string().optional(),
  url: z.string().url().optional().or(z.literal("").transform(() => undefined)),
});

r.post("/resources", upload.single("file"), h(async (req, res) => {
  const clean = Object.fromEntries(Object.entries(req.body).filter(([, v]) => v !== "" && v !== "undefined"));
  const b = ResourceBody.parse(clean);
  if (!b.url && !req.file) throw new HttpError(400, "Attach a file or add a link");
  if (!b.subject && !b.communityId) throw new HttpError(400, "Choose a subject or a community");
  const x = await prisma.resource.create({ data: { ...b, filePath: req.file?.filename, uploaderId: req.user!.id } });
  res.json({ id: x.id });
}));

r.post("/resources/:id/rate", h(async (req, res) => {
  const { stars, flag } = z.object({ stars: z.number().int().min(1).max(5), flag: z.enum(["OUTDATED", "INCORRECT", "DUPLICATE"]).nullable().optional() }).parse(req.body);
  const key = { userId_resourceId: { userId: req.user!.id, resourceId: req.params.id } };
  await prisma.resourceRating.upsert({ where: key, create: { userId: req.user!.id, resourceId: req.params.id, stars, flag: flag ?? null }, update: { stars, flag: flag ?? null } });
  res.json({ ok: true });
}));

// ---------- Contribution leaderboard (helpfulness, never message counts) ----------
export const POINTS = { resource: 10, usefulRating: 3, answer: 4, upvote: 5, teamLed: 8, collaboration: 5, hosted: 12 };

r.get("/leaderboard", h(async (_req, res) => {
  const users = await prisma.user.findMany({
    where: { role: "STUDENT", status: { not: "BANNED" }, onboarded: true },
    include: {
      resources: { include: { ratings: true } },
      comments: true,
      ledTeams: true,
      teamMemberships: true,
    },
  });
  const rows = users.map((u) => {
    const useful = u.resources.reduce((s, x) => s + x.ratings.filter((rt) => rt.stars >= 4).length, 0);
    const upvotes = u.comments.reduce((s, c) => s + c.upvotes, 0);
    const breakdown = {
      resources: u.resources.length * POINTS.resource + useful * POINTS.usefulRating,
      answers: u.comments.length * POINTS.answer + upvotes * POINTS.upvote,
      teams: u.ledTeams.length * POINTS.teamLed + u.teamMemberships.length * POINTS.collaboration,
    };
    const points = breakdown.resources + breakdown.answers + breakdown.teams;
    const badges: string[] = [];
    if (u.resources.length >= 3) badges.push("📚 Knowledge Sharer");
    if (upvotes >= 5) badges.push("💡 Problem Solver");
    if (u.ledTeams.length >= 1) badges.push("🏆 Community Builder");
    if (u.teamMemberships.length >= 2) badges.push("🤝 Great Collaborator");
    return { user: tinyUser(u), department: u.department, points, breakdown, badges };
  });
  res.json(rows.filter((r) => r.points > 0).sort((a, b) => b.points - a.points).slice(0, 20));
}));

export default r;
