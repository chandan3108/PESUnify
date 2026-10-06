import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { DEMO_MODE, EMAIL_DOMAIN, HttpError, SRN_RE, hashSrn, parseJson, prisma, sha, signToken } from "../lib.js";
import { enforceStatus, h, requireAuth, tokenFrom, userFromToken } from "../middleware.js";
import { fullUserInclude, toCard } from "../profiles.js";
import { GOALS, INTERESTS, SKILLS, CONNECTION_REASONS, REPORT_CATEGORIES } from "../taxonomy.js";

const r = Router();
const COLORS = ["#6366f1", "#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#8b5cf6", "#ef4444", "#14b8a6"];

const cookieOpts = { httpOnly: true, sameSite: "lax" as const, maxAge: 7 * 24 * 3600 * 1000 };

async function issueOtp(email: string) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  await prisma.otpCode.deleteMany({ where: { email } });
  await prisma.otpCode.create({ data: { email, codeHash: sha(code), expiresAt: new Date(Date.now() + 10 * 60_000) } });
  console.log(`\n[OTP] Code for ${email}: ${code}\n`);
  return code;
}

r.get("/taxonomy", (_req, res) => {
  res.json({ interests: INTERESTS, skills: SKILLS, goals: GOALS, connectionReasons: CONNECTION_REASONS, reportCategories: REPORT_CATEGORIES, emailDomain: EMAIL_DOMAIN });
});

const SignupBody = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email().transform((e) => e.toLowerCase().trim()),
  srn: z.string().transform((s) => s.trim().toUpperCase()),
  password: z.string().min(6),
  department: z.string().min(2),
  semester: z.coerce.number().int().min(1).max(8),
  campus: z.enum(["RR", "EC"]),
});

r.post("/auth/signup", h(async (req, res) => {
  const body = SignupBody.parse(req.body);
  if (!body.email.endsWith(`@${EMAIL_DOMAIN}`)) throw new HttpError(400, `Use your college email (@${EMAIL_DOMAIN})`);
  if (!SRN_RE.test(body.srn)) throw new HttpError(400, "Invalid SRN format (e.g. PES1UG23CS123)");

  const srnHash = hashSrn(body.srn);
  const existing = await prisma.user.findFirst({ where: { OR: [{ email: body.email }, { srnHash }] } });
  if (existing?.verified) throw new HttpError(409, "An account with this email or SRN already exists");
  if (existing) await prisma.user.delete({ where: { id: existing.id } });

  await prisma.user.create({
    data: {
      name: body.name, email: body.email, srnHash, passwordHash: await bcrypt.hash(body.password, 10),
      department: body.department, semester: body.semester, campus: body.campus,
      avatarColor: COLORS[Math.floor(Math.random() * COLORS.length)],
    },
  });
  const code = await issueOtp(body.email);
  res.json({ ok: true, email: body.email, demoOtp: DEMO_MODE ? code : undefined });
}));

r.post("/auth/resend", h(async (req, res) => {
  const email = z.string().email().parse(req.body.email).toLowerCase();
  const code = await issueOtp(email);
  res.json({ ok: true, demoOtp: DEMO_MODE ? code : undefined });
}));

r.post("/auth/verify", h(async (req, res) => {
  const { email, otp } = z.object({ email: z.string().email(), otp: z.string().length(6) }).parse(req.body);
  const rec = await prisma.otpCode.findFirst({ where: { email: email.toLowerCase(), codeHash: sha(otp), expiresAt: { gt: new Date() } } });
  if (!rec) throw new HttpError(400, "Invalid or expired OTP");
  const user = await prisma.user.update({ where: { email: email.toLowerCase() }, data: { verified: true } });
  await prisma.otpCode.deleteMany({ where: { email: user.email } });
  res.cookie("cc_token", signToken(user.id), cookieOpts).json({ ok: true });
}));

r.post("/auth/login", h(async (req, res) => {
  const { email, password } = z.object({ email: z.string(), password: z.string() }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, "Wrong email or password");
  if (user.statusUntil && user.statusUntil < new Date() && user.status !== "BANNED") {
    await prisma.user.update({ where: { id: user.id }, data: { status: "ACTIVE", statusUntil: null } });
  } else enforceStatus(user);
  if (!user.verified) {
    const code = await issueOtp(user.email);
    return res.json({ needsVerification: true, email: user.email, demoOtp: DEMO_MODE ? code : undefined });
  }
  res.cookie("cc_token", signToken(user.id), cookieOpts).json({ ok: true });
}));

r.post("/auth/logout", (_req, res) => {
  res.clearCookie("cc_token").json({ ok: true });
});

r.get("/auth/me", h(async (req, res) => {
  const u = await userFromToken(tokenFrom(req));
  if (!u || !u.verified) return res.json({ user: null });
  if (u.status === "BANNED" || u.status === "SUSPENDED") return res.clearCookie("cc_token").json({ user: null });
  const full = await prisma.user.findUniqueOrThrow({ where: { id: u.id }, include: fullUserInclude });
  const unread = await prisma.notification.count({ where: { userId: u.id, read: false } });
  const warnings = await prisma.moderationAction.findMany({
    where: { targetUserId: u.id, action: { in: ["WARN", "RESTRICT"] } }, orderBy: { createdAt: "desc" }, take: 1,
  });
  res.json({
    user: {
      ...toCard(full, u),
      email: full.email,
      namePrivacy: full.namePrivacy || "REAL_NAME",
      onboarded: full.onboarded,
      visibility: full.visibility,
      safeMode: full.safeMode,
      crossCampus: full.crossCampus,
      contactLinks: parseJson(full.contactLinks, {}),
      status: full.status,
      statusUntil: full.statusUntil,
      strikeCount: full.strikeCount,
      communities: full.memberships.map((m) => ({ id: m.community.id, name: m.community.name, emoji: m.community.emoji, slug: m.community.slug })),
      unread,
      latestWarning: warnings[0] ? { reason: warnings[0].reason, at: warnings[0].createdAt, action: warnings[0].action } : null,
    },
  });
}));

export default r;
