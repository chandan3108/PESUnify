import { Router } from "express";
import type { Server, Socket } from "socket.io";
import type { User } from "@prisma/client";
import { z } from "zod";
import { HttpError, blockedIds, getIo, isConnected, prisma } from "../lib.js";
import { canMessage, enforceStatus, h, requireAuth, userFromToken } from "../middleware.js";
import { tinyUser } from "../profiles.js";

const r = Router();
r.use(requireAuth);

export async function ensureDmRoom(a: string, b: string) {
  const dmKey = [a, b].sort().join(":");
  const existing = await prisma.chatRoom.findUnique({ where: { dmKey } });
  if (existing) return existing;
  const room = await prisma.chatRoom.create({
    data: { kind: "DM", dmKey, members: { create: [{ userId: a }, { userId: b }] } },
  });
  for (const uid of [a, b]) joinUserTo(uid, room.id);
  return room;
}

export async function ensureTeamRoom(teamId: string, name: string, userIds: string[]) {
  let room = await prisma.chatRoom.findUnique({ where: { teamId } });
  if (!room) room = await prisma.chatRoom.create({ data: { kind: "TEAM", teamId, name } });
  for (const uid of userIds) {
    await prisma.chatMember.upsert({ where: { roomId_userId: { roomId: room.id, userId: uid } }, create: { roomId: room.id, userId: uid }, update: {} });
    joinUserTo(uid, room.id);
  }
  return room;
}

/** Make any live sockets of a user join a newly created room. */
function joinUserTo(userId: string, roomId: string) {
  const io = getIo();
  io?.in(`user:${userId}`).socketsJoin(`room:${roomId}`);
  io?.to(`user:${userId}`).emit("rooms_changed");
}

const recentBodies = new Map<string, { body: string; roomId: string; at: number }[]>();

export async function sendMessage(user: User, roomId: string, rawBody: string) {
  enforceStatus(user);
  canMessage(user);
  const body = z.string().trim().min(1).max(2000).parse(rawBody);
  const room = await prisma.chatRoom.findUnique({ where: { id: roomId }, include: { members: true } });
  if (!room || !room.members.some((m) => m.userId === user.id)) throw new HttpError(403, "Not a member of this chat");
  if (room.expiresAt && room.expiresAt < new Date()) throw new HttpError(410, "This temporary chat has expired");

  if (room.kind === "DM") {
    const other = room.members.find((m) => m.userId !== user.id)!.userId;
    if ((await blockedIds(user.id)).has(other)) throw new HttpError(403, "You can't message this user");
    if (!(await isConnected(user.id, other))) throw new HttpError(403, "You can only DM accepted connections");
  }

  // Anti-spam: same message to >5 different rooms within 10 minutes
  const now = Date.now();
  const hist = (recentBodies.get(user.id) ?? []).filter((x) => now - x.at < 10 * 60_000);
  const sameRooms = new Set(hist.filter((x) => x.body === body).map((x) => x.roomId));
  sameRooms.add(roomId);
  if (sameRooms.size > 5) throw new HttpError(429, "Looks like spam: identical message sent to too many chats");
  hist.push({ body, roomId, at: now });
  recentBodies.set(user.id, hist);

  const msg = await prisma.message.create({ data: { roomId, senderId: user.id, body }, include: { sender: true } });
  const payload = { id: msg.id, roomId, body: msg.body, createdAt: msg.createdAt, sender: tinyUser(msg.sender) };
  getIo()?.to(`room:${roomId}`).emit("new_message", payload);
  return payload;
}

r.get("/chat/rooms", h(async (req, res) => {
  const uid = req.user!.id;
  const blocked = await blockedIds(uid);
  const rooms = await prisma.chatRoom.findMany({
    where: { members: { some: { userId: uid } } },
    include: {
      members: { include: { user: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  const out = rooms
    .map((rm) => {
      const other = rm.kind === "DM" ? rm.members.find((m) => m.userId !== uid)?.user : null;
      return {
        id: rm.id,
        kind: rm.kind,
        name: other ? other.name : rm.name,
        avatarColor: other?.avatarColor ?? "#0ea5e9",
        otherUserId: other?.id,
        memberCount: rm.members.length,
        expiresAt: rm.expiresAt,
        last: rm.messages[0] ? { body: rm.messages[0].body, at: rm.messages[0].createdAt } : null,
        updated: (rm.messages[0]?.createdAt ?? rm.createdAt).getTime(),
      };
    })
    .filter((rm) => !(rm.otherUserId && blocked.has(rm.otherUserId)))
    .sort((a, b) => b.updated - a.updated);
  res.json(out);
}));

r.get("/chat/rooms/:id/messages", h(async (req, res) => {
  const room = await prisma.chatRoom.findUnique({ where: { id: req.params.id }, include: { members: { include: { user: true } } } });
  if (!room || !room.members.some((m) => m.userId === req.user!.id)) throw new HttpError(403, "Not a member");
  const msgs = await prisma.message.findMany({ where: { roomId: room.id }, orderBy: { createdAt: "asc" }, include: { sender: true }, take: 200 });
  const other = room.kind === "DM" ? room.members.find((m) => m.userId !== req.user!.id)?.user : null;
  res.json({
    room: { id: room.id, kind: room.kind, name: other?.name ?? room.name, otherUserId: other?.id, teamId: room.teamId, members: room.members.map((m) => tinyUser(m.user)), expiresAt: room.expiresAt },
    messages: msgs.map((m) => ({ id: m.id, roomId: m.roomId, body: m.body, createdAt: m.createdAt, sender: tinyUser(m.sender) })),
  });
}));

r.post("/chat/rooms/:id/messages", h(async (req, res) => {
  res.json(await sendMessage(req.user!, req.params.id, req.body.body));
}));

r.post("/chat/dm/:userId", h(async (req, res) => {
  if (!(await isConnected(req.user!.id, req.params.userId))) throw new HttpError(403, "Connect first to start a conversation");
  const room = await ensureDmRoom(req.user!.id, req.params.userId);
  res.json({ roomId: room.id });
}));

// ---------- Socket.IO ----------
function cookieToken(header?: string) {
  const m = header?.match(/(?:^|;\s*)cc_token=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : undefined;
}

export function registerSockets(io: Server) {
  io.use(async (socket, next) => {
    const user = await userFromToken(cookieToken(socket.handshake.headers.cookie) ?? (socket.handshake.auth?.token as string));
    if (!user) return next(new Error("unauthorized"));
    socket.data.userId = user.id;
    next();
  });

  io.on("connection", async (socket: Socket) => {
    const uid = socket.data.userId as string;
    socket.join(`user:${uid}`);
    const rooms = await prisma.chatMember.findMany({ where: { userId: uid } });
    rooms.forEach((rm) => socket.join(`room:${rm.roomId}`));

    socket.on("send_message", async ({ roomId, body }, ack?: (r: unknown) => void) => {
      try {
        const user = await prisma.user.findUniqueOrThrow({ where: { id: uid } });
        const msg = await sendMessage(user, roomId, body);
        ack?.({ ok: true, msg });
      } catch (e: any) {
        ack?.({ ok: false, error: e?.message ?? "Failed" });
      }
    });

    socket.on("typing", async ({ roomId }) => {
      const user = await prisma.user.findUnique({ where: { id: uid } });
      socket.to(`room:${roomId}`).emit("typing", { roomId, userId: uid, name: user?.name });
    });
  });
}

export default r;
