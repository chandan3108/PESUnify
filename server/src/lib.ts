import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import type { Server } from "socket.io";

export const prisma = new PrismaClient();

export const JWT_SECRET = process.env.JWT_SECRET ?? "dev-secret";
export const EMAIL_DOMAIN = process.env.EMAIL_DOMAIN ?? "pesu.pes.edu";
export const DEMO_MODE = process.env.DEMO_MODE === "true";

export const SRN_RE = /^PES[12](UG|PG)\d{2}[A-Z]{2}\d{3}$/;

export function hashSrn(srn: string) {
  return crypto
    .createHash("sha256")
    .update(srn.trim().toUpperCase() + (process.env.SRN_PEPPER ?? ""))
    .digest("hex");
}

export const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export function signToken(userId: string) {
  return jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: "7d" });
}

export const parseJson = <T,>(s: string | null | undefined, fallback: T): T => {
  try {
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
};

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// ---- Socket.IO handle (set at boot) ----
let io: Server | null = null;
export const setIo = (s: Server) => (io = s);
export const getIo = () => io;

export async function notify(userId: string, type: string, text: string, link?: string) {
  const n = await prisma.notification.create({ data: { userId, type, text, link } });
  io?.to(`user:${userId}`).emit("notification", n);
  return n;
}

/** IDs of users who blocked me or whom I blocked — hidden everywhere. */
export async function blockedIds(userId: string): Promise<Set<string>> {
  const rows = await prisma.block.findMany({
    where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
  });
  return new Set(rows.map((r) => (r.blockerId === userId ? r.blockedId : r.blockerId)));
}

export async function isConnected(a: string, b: string) {
  const c = await prisma.connection.findFirst({
    where: { status: "ACCEPTED", OR: [{ fromId: a, toId: b }, { fromId: b, toId: a }] },
  });
  return !!c;
}

export async function connectedIds(userId: string): Promise<Set<string>> {
  const rows = await prisma.connection.findMany({
    where: { status: "ACCEPTED", OR: [{ fromId: userId }, { toId: userId }] },
  });
  return new Set(rows.map((r) => (r.fromId === userId ? r.toId : r.fromId)));
}
