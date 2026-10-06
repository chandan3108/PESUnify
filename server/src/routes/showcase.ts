import { Router } from "express";
import { z } from "zod";
import { HttpError, parseJson, prisma, connectedIds } from "../lib.js";
import { requireAuth, h } from "../middleware.js";

const r = Router();
r.use(requireAuth);

const ShowcaseSchema = z.object({
  title: z.string().min(2).max(120),
  category: z.enum([
    "ANIMATION",
    "VIDEO",
    "DESIGN",
    "ILLUSTRATION",
    "PHOTOGRAPHY",
    "CODE",
    "MUSIC",
    "WRITING",
    "EVENT_ORGANISED",
    "OTHER",
  ]),
  description: z.string().max(2000),
  role: z.string().max(80).optional().nullable(),
  skills: z.array(z.string()).default([]),
  mediaUrl: z.string().optional().nullable(),
  mediaType: z.enum(["image", "gif", "video", "file"]).optional().nullable(),
  externalUrl: z.string().url().optional().nullable(),
  date: z.string().optional().nullable(),
  visibility: z.enum(["EVERYONE", "CONNECTIONS", "RECRUITERS", "ONLY_ME"]).default("EVERYONE"),
  order: z.number().int().default(0),
});

// Get current user's showcase items
r.get("/me/showcase", h(async (req, res) => {
  const items = await prisma.showcaseItem.findMany({
    where: { userId: req.user!.id },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });
  res.json(
    items.map((i) => ({
      ...i,
      skills: parseJson<string[]>(i.skills, []),
    }))
  );
}));

// Create a showcase item
r.post("/me/showcase", h(async (req, res) => {
  const b = ShowcaseSchema.parse(req.body);
  const count = await prisma.showcaseItem.count({ where: { userId: req.user!.id } });
  const item = await prisma.showcaseItem.create({
    data: {
      userId: req.user!.id,
      title: b.title,
      category: b.category,
      description: b.description,
      role: b.role,
      skills: JSON.stringify(b.skills),
      mediaUrl: b.mediaUrl,
      mediaType: b.mediaType,
      externalUrl: b.externalUrl,
      date: b.date ? new Date(b.date) : null,
      visibility: b.visibility,
      order: b.order || count,
    },
  });
  res.json({
    ...item,
    skills: parseJson<string[]>(item.skills, []),
  });
}));

// Update a showcase item
r.put("/me/showcase/:id", h(async (req, res) => {
  const b = ShowcaseSchema.partial().parse(req.body);
  const existing = await prisma.showcaseItem.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user!.id) {
    throw new HttpError(404, "Showcase item not found");
  }

  const updated = await prisma.showcaseItem.update({
    where: { id: req.params.id },
    data: {
      ...(b.title !== undefined ? { title: b.title } : {}),
      ...(b.category !== undefined ? { category: b.category } : {}),
      ...(b.description !== undefined ? { description: b.description } : {}),
      ...(b.role !== undefined ? { role: b.role } : {}),
      ...(b.skills !== undefined ? { skills: JSON.stringify(b.skills) } : {}),
      ...(b.mediaUrl !== undefined ? { mediaUrl: b.mediaUrl } : {}),
      ...(b.mediaType !== undefined ? { mediaType: b.mediaType } : {}),
      ...(b.externalUrl !== undefined ? { externalUrl: b.externalUrl } : {}),
      ...(b.date !== undefined ? { date: b.date ? new Date(b.date) : null } : {}),
      ...(b.visibility !== undefined ? { visibility: b.visibility } : {}),
      ...(b.order !== undefined ? { order: b.order } : {}),
    },
  });

  res.json({
    ...updated,
    skills: parseJson<string[]>(updated.skills, []),
  });
}));

// Reorder showcase items
r.put("/me/showcase/order", h(async (req, res) => {
  const { items } = z.object({
    items: z.array(z.object({ id: z.string(), order: z.number().int() })),
  }).parse(req.body);

  await prisma.$transaction(
    items.map((i) =>
      prisma.showcaseItem.updateMany({
        where: { id: i.id, userId: req.user!.id },
        data: { order: i.order },
      })
    )
  );
  res.json({ ok: true });
}));

// Delete a showcase item
r.delete("/me/showcase/:id", h(async (req, res) => {
  const existing = await prisma.showcaseItem.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.userId !== req.user!.id) {
    throw new HttpError(404, "Showcase item not found");
  }
  await prisma.showcaseItem.delete({ where: { id: req.params.id } });
  res.json({ ok: true });
}));

// Get a target user's showcase items
r.get("/users/:id/showcase", h(async (req, res) => {
  const targetId = req.params.id;
  const isSelf = targetId === req.user!.id;
  const isStaff = req.user!.role !== "STUDENT";
  const conns = await connectedIds(req.user!.id);
  const connected = conns.has(targetId);

  // Check if current user is reviewer for a drive this target applied to
  const isRecruiter = await prisma.application.findFirst({
    where: {
      userId: targetId,
      drive: {
        club: {
          members: {
            some: {
              userId: req.user!.id,
              canManage: true,
            },
          },
        },
      },
    },
  });

  const items = await prisma.showcaseItem.findMany({
    where: {
      userId: targetId,
      ...(isSelf || isStaff
        ? {}
        : isRecruiter
        ? { visibility: { in: ["EVERYONE", "CONNECTIONS", "RECRUITERS"] } }
        : connected
        ? { visibility: { in: ["EVERYONE", "CONNECTIONS"] } }
        : { visibility: "EVERYONE" }),
    },
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  res.json(
    items.map((i) => ({
      ...i,
      skills: parseJson<string[]>(i.skills, []),
    }))
  );
}));

export default r;
