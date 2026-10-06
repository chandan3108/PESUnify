import { Router } from "express";
import { z } from "zod";
import type { User } from "@prisma/client";
import { HttpError, blockedIds, notify, parseJson, prisma } from "../lib.js";
import { canMessage, h, requireAuth } from "../middleware.js";
import { tinyUser } from "../profiles.js";

const r = Router();
r.use(requireAuth);

async function checkCommunityMod(communityId: string, userId: string, role: string) {
  if (role !== "STUDENT") return true;
  const mem = await prisma.communityMember.findUnique({
    where: { userId_communityId: { userId, communityId } },
  });
  if (!mem || !["OWNER", "MOD"].includes(mem.role)) {
    throw new HttpError(403, "Moderator privileges required");
  }
  return true;
}

// ----------------- COMMUNITIES -----------------

// List Communities
r.get("/communities", h(async (req, res) => {
  const uid = req.user!.id;
  const memberships = await prisma.communityMember.findMany({ where: { userId: uid } });
  const myJoinedMap = new Map(memberships.map((m) => [m.communityId, m]));

  const joinRequests = await prisma.joinRequest.findMany({
    where: { userId: uid },
  });
  const requestMap = new Map(joinRequests.map((jr) => [jr.communityId, jr.status]));

  const list = await prisma.community.findMany({
    include: {
      _count: { select: { members: true, posts: true, events: true } },
    },
    orderBy: { name: "asc" },
  });

  // Filter out HIDDEN communities unless user is a member
  const filtered = list.filter((c) => {
    if (c.visibility === "HIDDEN" && !myJoinedMap.has(c.id) && req.user!.role === "STUDENT") {
      return false;
    }
    return true;
  });

  res.json(
    filtered.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      emoji: c.emoji,
      iconUrl: c.iconUrl,
      coverUrl: c.coverUrl,
      coverType: c.coverType,
      accentColor: c.accentColor,
      cardStyle: c.cardStyle,
      visibility: c.visibility,
      isOfficial: c.isOfficial,
      rules: parseJson<string[]>(c.rules, []),
      tags: parseJson<string[]>(c.tags, []),
      joined: myJoinedMap.has(c.id),
      myRole: myJoinedMap.get(c.id)?.role ?? null,
      myLevel: myJoinedMap.get(c.id)?.level ?? null,
      joinRequestStatus: requestMap.get(c.id) ?? null,
      _count: c._count,
    }))
  );
}));

// Community Details
r.get("/communities/:slug", h(async (req, res) => {
  const uid = req.user!.id;
  const c = await prisma.community.findUnique({
    where: { slug: req.params.slug },
    include: {
      _count: { select: { members: true, posts: true } },
      members: {
        include: { user: true },
        take: 30,
        orderBy: [{ role: "asc" }, { level: "desc" }],
      },
      events: {
        where: { kind: "MEETUP", status: "APPROVED" },
        orderBy: { startsAt: "asc" },
        include: { _count: { select: { participants: true } } },
      },
    },
  });

  if (!c) throw new HttpError(404, "Community not found");

  const myMembership = await prisma.communityMember.findUnique({
    where: { userId_communityId: { userId: uid, communityId: c.id } },
  });

  const myRequest = await prisma.joinRequest.findUnique({
    where: { communityId_userId: { communityId: c.id, userId: uid } },
  });

  const isMod =
    req.user!.role !== "STUDENT" ||
    (myMembership && ["OWNER", "MOD"].includes(myMembership.role));

  // Role hierarchy sort
  const rolePriority: Record<string, number> = { OWNER: 1, MOD: 2, MEMBER: 3 };
  const sortedMembers = [...c.members].sort(
    (a, b) => (rolePriority[a.role] || 99) - (rolePriority[b.role] || 99)
  );

  res.json({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    emoji: c.emoji,
    iconUrl: c.iconUrl,
    coverUrl: c.coverUrl,
    coverType: c.coverType,
    accentColor: c.accentColor,
    cardStyle: c.cardStyle,
    visibility: c.visibility,
    isOfficial: c.isOfficial,
    joinQuestion: c.joinQuestion,
    rules: parseJson<string[]>(c.rules, []),
    tags: parseJson<string[]>(c.tags, []),
    joined: !!myMembership,
    myRole: myMembership?.role ?? null,
    myLevel: myMembership?.level ?? null,
    isMod,
    joinRequestStatus: myRequest?.status ?? null,
    members: sortedMembers.map((m) => ({
      ...tinyUser(m.user),
      department: m.user.department,
      semester: m.user.semester,
      role: m.role,
      level: m.level ?? 1,
    })),
    meetups: c.events.map((e) => ({
      ...e,
      tags: parseJson<string[]>(e.tags, []),
      attendeesCount: e._count.participants,
    })),
    _count: c._count,
  });
}));

// Create Custom Community
const CommunityCreateBody = z.object({
  name: z.string().min(3).max(60),
  slug: z.string().min(3).max(60).regex(/^[a-z0-9-]+$/),
  description: z.string().min(10).max(1000),
  emoji: z.string().default("Sparkles"), // Outline icon name or badge
  iconUrl: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  coverType: z.enum(["image", "gif", "video"]).default("image"),
  accentColor: z.string().default("#6366f1"),
  cardStyle: z.enum(["classic", "banner", "glass", "gradient"]).default("banner"),
  visibility: z.enum(["PUBLIC", "PRIVATE", "HIDDEN"]).default("PUBLIC"),
  rules: z.array(z.string()).default([]),
  joinQuestion: z.string().max(200).optional().nullable(),
  tags: z.array(z.string()).default([]),
});

r.post("/communities", h(async (req, res) => {
  const b = CommunityCreateBody.parse(req.body);
  const exists = await prisma.community.findUnique({ where: { slug: b.slug } });
  if (exists) throw new HttpError(400, "Community URL / slug already exists");

  const community = await prisma.community.create({
    data: {
      name: b.name,
      slug: b.slug,
      description: b.description,
      emoji: b.emoji,
      iconUrl: b.iconUrl,
      coverUrl: b.coverUrl,
      coverType: b.coverType,
      accentColor: b.accentColor,
      cardStyle: b.cardStyle,
      visibility: b.visibility,
      rules: JSON.stringify(b.rules),
      joinQuestion: b.joinQuestion,
      tags: JSON.stringify(b.tags),
      createdById: req.user!.id,
      members: {
        create: {
          userId: req.user!.id,
          role: "OWNER",
          level: 3, // Devoted by default for creator
        },
      },
    },
  });

  res.json(community);
}));

// Update Community
r.put("/communities/:id", h(async (req, res) => {
  await checkCommunityMod(req.params.id, req.user!.id, req.user!.role);
  const b = CommunityCreateBody.partial().parse(req.body);
  const updated = await prisma.community.update({
    where: { id: req.params.id },
    data: {
      ...(b.name ? { name: b.name } : {}),
      ...(b.description ? { description: b.description } : {}),
      ...(b.emoji ? { emoji: b.emoji } : {}),
      ...(b.iconUrl !== undefined ? { iconUrl: b.iconUrl } : {}),
      ...(b.coverUrl !== undefined ? { coverUrl: b.coverUrl } : {}),
      ...(b.coverType ? { coverType: b.coverType } : {}),
      ...(b.accentColor ? { accentColor: b.accentColor } : {}),
      ...(b.cardStyle ? { cardStyle: b.cardStyle } : {}),
      ...(b.visibility ? { visibility: b.visibility } : {}),
      ...(b.rules ? { rules: JSON.stringify(b.rules) } : {}),
      ...(b.joinQuestion !== undefined ? { joinQuestion: b.joinQuestion } : {}),
      ...(b.tags ? { tags: JSON.stringify(b.tags) } : {}),
    },
  });
  res.json(updated);
}));

// Request to Join Community (No free join)
r.post("/communities/:id/join-requests", h(async (req, res) => {
  const communityId = req.params.id;
  const community = await prisma.community.findUniqueOrThrow({ where: { id: communityId } });
  const uid = req.user!.id;

  // Already a member?
  const existingMember = await prisma.communityMember.findUnique({
    where: { userId_communityId: { userId: uid, communityId } },
  });
  if (existingMember) throw new HttpError(400, "You are already a member of this community");

  const { answer, level } = z
    .object({
      answer: z.string().max(500).optional().nullable(),
      level: z.number().int().min(1).max(3).default(1),
    })
    .parse(req.body);

  const reqRecord = await prisma.joinRequest.upsert({
    where: { communityId_userId: { communityId, userId: uid } },
    create: {
      communityId,
      userId: uid,
      answer,
      status: "PENDING",
    },
    update: {
      answer,
      status: "PENDING",
    },
  });

  // Notify community mods / owner
  const mods = await prisma.communityMember.findMany({
    where: { communityId, role: { in: ["OWNER", "MOD"] } },
    select: { userId: true },
  });
  for (const m of mods) {
    await notify(
      m.userId,
      "COMMUNITY",
      `${req.user!.name} requested to join ${community.name}`,
      `/c/${community.slug}`
    );
  }

  res.json({ ok: true, request: reqRecord });
}));

// List Join Requests (Mod view)
r.get("/communities/:id/join-requests", h(async (req, res) => {
  await checkCommunityMod(req.params.id, req.user!.id, req.user!.role);
  const requests = await prisma.joinRequest.findMany({
    where: { communityId: req.params.id, status: "PENDING" },
    include: {
      user: {
        select: { id: true, name: true, avatarColor: true, department: true, semester: true, bio: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(requests);
}));

// Approve Join Request
r.post("/join-requests/:id/approve", h(async (req, res) => {
  const jr = await prisma.joinRequest.findUniqueOrThrow({
    where: { id: req.params.id },
    include: { community: true },
  });
  await checkCommunityMod(jr.communityId, req.user!.id, req.user!.role);

  await prisma.$transaction([
    prisma.joinRequest.update({
      where: { id: jr.id },
      data: { status: "APPROVED", reviewedById: req.user!.id },
    }),
    prisma.communityMember.upsert({
      where: { userId_communityId: { userId: jr.userId, communityId: jr.communityId } },
      create: {
        userId: jr.userId,
        communityId: jr.communityId,
        role: "MEMBER",
        level: 1, // Default Curious on acceptance
      },
      update: { role: "MEMBER" },
    }),
  ]);

  await notify(
    jr.userId,
    "COMMUNITY",
    `Your request to join ${jr.community.name} was approved!`,
    `/c/${jr.community.slug}`
  );

  res.json({ ok: true });
}));

// Reject Join Request
r.post("/join-requests/:id/reject", h(async (req, res) => {
  const jr = await prisma.joinRequest.findUniqueOrThrow({
    where: { id: req.params.id },
    include: { community: true },
  });
  await checkCommunityMod(jr.communityId, req.user!.id, req.user!.role);

  await prisma.joinRequest.update({
    where: { id: jr.id },
    data: { status: "REJECTED", reviewedById: req.user!.id },
  });

  res.json({ ok: true });
}));

// Leave Community
r.post("/communities/:id/leave", h(async (req, res) => {
  await prisma.communityMember.deleteMany({
    where: { userId: req.user!.id, communityId: req.params.id },
  });
  res.json({ ok: true });
}));

// Update Member Role / Level
r.put("/communities/:id/members/:userId", h(async (req, res) => {
  const isSelf = req.params.userId === req.user!.id;
  const isMod =
    req.user!.role !== "STUDENT" ||
    (await prisma.communityMember.findFirst({
      where: { communityId: req.params.id, userId: req.user!.id, role: { in: ["OWNER", "MOD"] } },
    }));

  const { role, level } = z
    .object({
      role: z.enum(["OWNER", "MOD", "MEMBER"]).optional(),
      level: z.number().int().min(1).max(3).optional(),
    })
    .parse(req.body);

  if (role && !isMod) throw new HttpError(403, "Only moderators can update member roles");
  if (level && !isSelf && !isMod) throw new HttpError(403, "Cannot change another user's engagement level");

  const updated = await prisma.communityMember.update({
    where: { userId_communityId: { userId: req.params.userId, communityId: req.params.id } },
    data: {
      ...(role ? { role } : {}),
      ...(level ? { level } : {}),
    },
  });

  res.json(updated);
}));

// Schedule Unofficial Community Meetup
r.post("/communities/:id/meetups", h(async (req, res) => {
  const communityId = req.params.id;
  const mem = await prisma.communityMember.findUnique({
    where: { userId_communityId: { userId: req.user!.id, communityId } },
  });
  if (!mem && req.user!.role === "STUDENT") {
    throw new HttpError(403, "You must be a community member to schedule a meetup");
  }

  const MeetupBody = z.object({
    title: z.string().min(3).max(100),
    description: z.string().max(1000),
    startsAt: z.string(),
    location: z.string().min(2).max(100),
    capacity: z.number().int().positive().optional().nullable(),
    posterUrl: z.string().optional().nullable(),
  });

  const b = MeetupBody.parse(req.body);

  const meetup = await prisma.event.create({
    data: {
      title: b.title,
      description: b.description,
      kind: "MEETUP",
      status: "APPROVED", // No admin approval needed for community meetups!
      startsAt: new Date(b.startsAt),
      location: b.location,
      capacity: b.capacity,
      posterUrl: b.posterUrl,
      hostCommunityId: communityId,
      createdById: req.user!.id,
      visibility: "COMMUNITY",
      tags: JSON.stringify(["Meetup"]),
    },
  });

  res.json(meetup);
}));

// ----------------- REDDIT-STYLE FORUM & POSTS -----------------

function postAuthor(p: { anonymous: boolean; author: User }, viewer: User) {
  if (p.anonymous && viewer.role === "STUDENT" && p.author.id !== viewer.id) return null;
  return { ...tinyUser(p.author), anonymous: p.anonymous };
}

// List Posts (Hot, New, Top)
r.get("/posts", h(async (req, res) => {
  const { communityId, eventId, type, sort = "hot", flair } = req.query as Record<
    string,
    string | undefined
  >;
  const blocked = await blockedIds(req.user!.id);

  const where: any = {
    removed: false,
    authorId: { notIn: [...blocked] },
  };
  if (communityId) where.communityId = communityId;
  if (eventId) where.eventId = eventId;
  if (type) where.type = type;
  if (flair) where.flair = flair;

  const posts = await prisma.post.findMany({
    where,
    include: {
      author: true,
      community: { select: { id: true, name: true, slug: true, emoji: true, accentColor: true } },
      event: { select: { id: true, title: true } },
      attachments: true,
      votes: { where: { userId: req.user!.id } },
      _count: { select: { comments: true } },
    },
    take: 100,
  });

  // Calculate hot score: Reddit's algorithm
  // hot = log10(max(|score|, 1)) * sign(score) + (createdAt.getTime() - epoch) / 45000000
  const epoch = 1704067200000; // 2024-01-01
  function getHotScore(score: number, createdAt: Date): number {
    const s = score;
    const order = Math.log10(Math.max(Math.abs(s), 1));
    const sign = s > 0 ? 1 : s < 0 ? -1 : 0;
    const seconds = (createdAt.getTime() - epoch) / 1000;
    return sign * order + seconds / 45000;
  }

  const mapped = posts.map((p) => ({
    id: p.id,
    type: p.type,
    intent: p.intent,
    title: p.title,
    body: p.body,
    flair: p.flair,
    score: p.score,
    pinned: p.pinned,
    locked: p.locked,
    tags: parseJson<string[]>(p.tags, []),
    createdAt: p.createdAt,
    comments: p._count.comments,
    author: postAuthor(p, req.user!),
    community: p.community,
    event: p.event,
    attachments: p.attachments,
    myVote: p.votes[0]?.value ?? 0,
    hotScore: getHotScore(p.score, p.createdAt),
  }));

  // Sort
  if (sort === "new") {
    mapped.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.createdAt.getTime() - a.createdAt.getTime());
  } else if (sort === "top") {
    mapped.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.score - a.score);
  } else {
    // Default: hot
    mapped.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.hotScore - a.hotScore);
  }

  res.json(mapped);
}));

// Create Post with Attachments & Flair
const PostBody = z.object({
  communityId: z.string().optional().nullable(),
  eventId: z.string().optional().nullable(),
  type: z.enum(["DISCUSSION", "LOOKING_FOR", "QUESTION"]).default("DISCUSSION"),
  intent: z.string().optional().nullable(),
  title: z.string().min(3).max(140),
  body: z.string().min(1).max(5000),
  flair: z.string().max(40).optional().nullable(),
  tags: z.array(z.string()).default([]),
  anonymous: z.boolean().default(false),
  attachments: z
    .array(
      z.object({
        url: z.string(),
        name: z.string(),
        mime: z.string(),
        size: z.number().int(),
        kind: z.string(),
      })
    )
    .default([]),
});

r.post("/posts", h(async (req, res) => {
  canMessage(req.user!);
  const b = PostBody.parse(req.body);
  if (b.anonymous && b.type !== "QUESTION") {
    throw new HttpError(400, "Anonymous posting is only permitted for questions");
  }

  const p = await prisma.post.create({
    data: {
      authorId: req.user!.id,
      communityId: b.communityId,
      eventId: b.eventId,
      type: b.type,
      intent: b.intent,
      title: b.title,
      body: b.body,
      flair: b.flair,
      tags: JSON.stringify(b.tags),
      anonymous: b.anonymous,
      score: 1, // Author automatically gets 1 upvote
      votes: {
        create: {
          userId: req.user!.id,
          targetType: "POST",
          targetId: "temp",
          value: 1,
        },
      },
      attachments: {
        create: b.attachments.map((att) => ({
          ownerType: "POST",
          ownerId: "temp",
          url: att.url,
          name: att.name,
          mime: att.mime,
          size: att.size,
          kind: att.kind,
          uploaderId: req.user!.id,
        })),
      },
    },
    include: { attachments: true },
  });

  // Fix ownerId / targetId for relations
  await prisma.vote.updateMany({
    where: { userId: req.user!.id, targetId: "temp" },
    data: { targetId: p.id, postId: p.id },
  });
  await prisma.attachment.updateMany({
    where: { postId: p.id, ownerId: "temp" },
    data: { ownerId: p.id },
  });

  res.json({ id: p.id });
}));

// Get Post with Nested Threaded Comments
r.get("/posts/:id", h(async (req, res) => {
  const uid = req.user!.id;
  const blocked = await blockedIds(uid);

  const p = await prisma.post.findUnique({
    where: { id: req.params.id },
    include: {
      author: true,
      community: true,
      event: true,
      attachments: true,
      votes: { where: { userId: uid } },
      comments: {
        include: {
          author: true,
          attachments: true,
          votes: { where: { userId: uid } },
        },
        orderBy: [{ score: "desc" }, { createdAt: "asc" }],
      },
    },
  });

  if (!p || (p.removed && req.user!.role === "STUDENT")) {
    throw new HttpError(404, "Post not found");
  }

  // Build recursive comment tree
  const commentList = p.comments
    .filter((c) => !blocked.has(c.authorId))
    .map((c) => ({
      id: c.id,
      parentId: c.parentId,
      body: c.body,
      score: c.score,
      createdAt: c.createdAt,
      author: tinyUser(c.author),
      attachments: c.attachments,
      myVote: c.votes[0]?.value ?? 0,
      replies: [] as any[],
    }));

  const byId = new Map(commentList.map((c) => [c.id, c]));
  const rootComments: typeof commentList = [];

  for (const c of commentList) {
    if (c.parentId && byId.has(c.parentId)) {
      byId.get(c.parentId)!.replies.push(c);
    } else {
      rootComments.push(c);
    }
  }

  res.json({
    id: p.id,
    type: p.type,
    intent: p.intent,
    title: p.title,
    body: p.body,
    flair: p.flair,
    score: p.score,
    pinned: p.pinned,
    locked: p.locked,
    tags: parseJson<string[]>(p.tags, []),
    createdAt: p.createdAt,
    removed: p.removed,
    author: postAuthor(p, req.user!),
    community: p.community
      ? { id: p.community.id, name: p.community.name, slug: p.community.slug, emoji: p.community.emoji }
      : null,
    event: p.event ? { id: p.event.id, title: p.event.title } : null,
    attachments: p.attachments,
    myVote: p.votes[0]?.value ?? 0,
    comments: rootComments,
  });
}));

// Add Comment (Supports nested replies via parentId & attachments)
r.post("/posts/:id/comments", h(async (req, res) => {
  canMessage(req.user!);
  const { body, parentId, attachments = [] } = z
    .object({
      body: z.string().min(1).max(2000),
      parentId: z.string().optional().nullable(),
      attachments: z
        .array(
          z.object({
            url: z.string(),
            name: z.string(),
            mime: z.string(),
            size: z.number().int(),
            kind: z.string(),
          })
        )
        .default([]),
    })
    .parse(req.body);

  const post = await prisma.post.findUnique({ where: { id: req.params.id } });
  if (!post || post.removed) throw new HttpError(404, "Post not found");
  if (post.locked) throw new HttpError(403, "This post is locked for comments");

  const comment = await prisma.comment.create({
    data: {
      postId: post.id,
      authorId: req.user!.id,
      parentId,
      body,
      score: 1,
      votes: {
        create: {
          userId: req.user!.id,
          targetType: "COMMENT",
          targetId: "temp",
          value: 1,
        },
      },
      attachments: {
        create: attachments.map((att) => ({
          ownerType: "COMMENT",
          ownerId: "temp",
          url: att.url,
          name: att.name,
          mime: att.mime,
          size: att.size,
          kind: att.kind,
          uploaderId: req.user!.id,
        })),
      },
    },
    include: { author: true, attachments: true },
  });

  // Fix ownerId / targetId
  await prisma.vote.updateMany({
    where: { userId: req.user!.id, targetId: "temp" },
    data: { targetId: comment.id, commentId: comment.id },
  });
  await prisma.attachment.updateMany({
    where: { commentId: comment.id, ownerId: "temp" },
    data: { ownerId: comment.id },
  });

  // Send notification to post author or parent comment author
  if (parentId) {
    const parent = await prisma.comment.findUnique({ where: { id: parentId } });
    if (parent && parent.authorId !== req.user!.id) {
      await notify(
        parent.authorId,
        "COMMENT",
        `${req.user!.name} replied to your comment on "${post.title.slice(0, 30)}"`,
        `/posts/${post.id}`
      );
    }
  } else if (post.authorId !== req.user!.id) {
    await notify(
      post.authorId,
      "COMMENT",
      `${req.user!.name} commented on "${post.title.slice(0, 30)}"`,
      `/posts/${post.id}`
    );
  }

  res.json({
    id: comment.id,
    body: comment.body,
    score: comment.score,
    createdAt: comment.createdAt,
    author: tinyUser(comment.author),
    attachments: comment.attachments,
    myVote: 1,
    replies: [],
  });
}));

// ----------------- VOTING (POSTS & COMMENTS) -----------------
r.post("/votes", h(async (req, res) => {
  const { targetType, targetId, value } = z
    .object({
      targetType: z.enum(["POST", "COMMENT"]),
      targetId: z.string(),
      value: z.number().int().refine((v) => v === 1 || v === -1),
    })
    .parse(req.body);

  const uid = req.user!.id;
  const existing = await prisma.vote.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: uid,
        targetType,
        targetId,
      },
    },
  });

  let delta = 0;
  let newVoteValue = 0;

  if (!existing) {
    // New vote
    await prisma.vote.create({
      data: {
        userId: uid,
        targetType,
        targetId,
        value,
        postId: targetType === "POST" ? targetId : null,
        commentId: targetType === "COMMENT" ? targetId : null,
      },
    });
    delta = value;
    newVoteValue = value;
  } else if (existing.value === value) {
    // Toggle off existing vote
    await prisma.vote.delete({
      where: { userId_targetType_targetId: { userId: uid, targetType, targetId } },
    });
    delta = -value;
    newVoteValue = 0;
  } else {
    // Change vote (e.g. +1 to -1 or -1 to +1)
    await prisma.vote.update({
      where: { userId_targetType_targetId: { userId: uid, targetType, targetId } },
      data: { value },
    });
    delta = 2 * value;
    newVoteValue = value;
  }

  // Update target score
  let updatedScore = 0;
  if (targetType === "POST") {
    const p = await prisma.post.update({
      where: { id: targetId },
      data: { score: { increment: delta } },
    });
    updatedScore = p.score;
  } else {
    const c = await prisma.comment.update({
      where: { id: targetId },
      data: { score: { increment: delta } },
    });
    updatedScore = c.score;
  }

  res.json({ ok: true, score: updatedScore, userVote: newVoteValue });
}));

// Mod Actions: Pin / Lock Post
r.post("/posts/:id/pin", h(async (req, res) => {
  const post = await prisma.post.findUniqueOrThrow({ where: { id: req.params.id } });
  if (post.communityId) {
    await checkCommunityMod(post.communityId, req.user!.id, req.user!.role);
  } else if (req.user!.role === "STUDENT") {
    throw new HttpError(403, "Admin privileges required");
  }
  const updated = await prisma.post.update({
    where: { id: post.id },
    data: { pinned: !post.pinned },
  });
  res.json({ ok: true, pinned: updated.pinned });
}));

r.post("/posts/:id/lock", h(async (req, res) => {
  const post = await prisma.post.findUniqueOrThrow({ where: { id: req.params.id } });
  if (post.communityId) {
    await checkCommunityMod(post.communityId, req.user!.id, req.user!.role);
  } else if (req.user!.role === "STUDENT") {
    throw new HttpError(403, "Admin privileges required");
  }
  const updated = await prisma.post.update({
    where: { id: post.id },
    data: { locked: !post.locked },
  });
  res.json({ ok: true, locked: updated.locked });
}));

export default r;
