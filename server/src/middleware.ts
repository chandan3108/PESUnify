import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import type { User } from "@prisma/client";
import { HttpError, JWT_SECRET, prisma } from "./lib.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export async function userFromToken(token?: string): Promise<User | null> {
  if (!token) return null;
  try {
    const { sub } = jwt.verify(token, JWT_SECRET) as { sub: string };
    let user = await prisma.user.findUnique({ where: { id: sub } });
    if (!user) return null;
    // Auto-lift expired temporary restrictions
    if (user.statusUntil && user.statusUntil < new Date() && user.status !== "BANNED") {
      user = await prisma.user.update({ where: { id: user.id }, data: { status: "ACTIVE", statusUntil: null } });
    }
    return user;
  } catch {
    return null;
  }
}

export function tokenFrom(req: Request) {
  const h = req.headers.authorization;
  return req.cookies?.cc_token ?? (h?.startsWith("Bearer ") ? h.slice(7) : undefined);
}

export function enforceStatus(user: User) {
  if (user.status === "BANNED") throw new HttpError(403, "This account has been permanently banned for violating community guidelines.");
  if (user.status === "SUSPENDED")
    throw new HttpError(403, `Account suspended until ${user.statusUntil?.toLocaleString("en-IN") ?? "further notice"}.`);
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  if (req.user) return next(); // already authenticated by an earlier router
  try {
    const user = await userFromToken(tokenFrom(req));
    if (!user) throw new HttpError(401, "Please log in");
    if (!user.verified) throw new HttpError(403, "Please verify your student account first");
    enforceStatus(user);
    req.user = user;
    next();
  } catch (e) {
    next(e);
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new HttpError(403, "Moderators only"));
    next();
  };
}

export function canMessage(user: User) {
  if (user.status === "MSG_RESTRICTED")
    throw new HttpError(403, `Messaging is restricted on your account until ${user.statusUntil?.toLocaleString("en-IN")}.`);
}

/** Wrap async route handlers so thrown errors reach the error middleware. */
export const h =
  (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) =>
    fn(req, res).catch(next);
