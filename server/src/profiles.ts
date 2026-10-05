import type { Prisma, User } from "@prisma/client";
import { blockedIds, connectedIds, parseJson, prisma } from "./lib.js";
import type { MatchProfile } from "./engine/matchScore.js";
import type { Candidate } from "./engine/teamMatcher.js";

export const fullUserInclude = {
  interests: { include: { tag: true } },
  skills: { include: { tag: true } },
  memberships: { include: { community: true } },
} satisfies Prisma.UserInclude;

export type FullUser = Prisma.UserGetPayload<{ include: typeof fullUserInclude }>;

export function toMatchProfile(u: FullUser): MatchProfile {
  return {
    id: u.id,
    interests: u.interests.map((i) => i.tag.name),
    skills: u.skills.map((s) => s.tag.name),
    lookingFor: parseJson<string[]>(u.lookingFor, []),
    communities: u.memberships.map((m) => m.community.name),
    department: u.department,
    semester: u.semester,
  };
}

export function toCandidate(u: FullUser): Candidate {
  return {
    id: u.id,
    interests: u.interests.map((i) => i.tag.name),
    skills: u.skills.map((s) => ({ name: s.tag.name, level: s.level })),
    lookingFor: parseJson<string[]>(u.lookingFor, []),
  };
}

/** Minimal, always-safe card. Never includes email, SRN hash or contacts. */
export function toCard(u: FullUser) {
  return {
    id: u.id,
    name: u.name,
    verified: u.verified,
    department: u.department,
    semester: u.semester,
    campus: u.campus,
    avatarColor: u.avatarColor,
    bio: u.bio,
    role: u.role,
    interests: u.interests.map((i) => ({ name: i.tag.name, emoji: i.tag.emoji })),
    skills: u.skills.map((s) => ({ name: s.tag.name, level: s.level })),
    lookingFor: parseJson<string[]>(u.lookingFor, []),
  };
}

export const tinyUser = (u: Pick<User, "id" | "name" | "avatarColor">) => ({
  id: u.id,
  name: u.name,
  avatarColor: u.avatarColor,
});

export async function canViewDetails(viewer: User, target: FullUser, connected: boolean) {
  if (viewer.id === target.id || viewer.role !== "STUDENT") return true;
  if (connected) return true;
  if (target.visibility === "VERIFIED") return true;
  if (target.visibility === "COMMUNITIES") {
    const mine = await prisma.communityMember.findMany({ where: { userId: viewer.id } });
    const ids = new Set(mine.map((m) => m.communityId));
    return target.memberships.some((m) => ids.has(m.communityId));
  }
  return false; // CONNECTIONS or PRIVATE
}

/** Privacy-filtered profile DTO for GET /users/:id */
export async function publicProfile(viewer: User, target: FullUser) {
  const conns = await connectedIds(viewer.id);
  const connected = conns.has(target.id);
  const full = await canViewDetails(viewer, target, connected);
  const base = {
    id: target.id,
    name: target.name,
    verified: target.verified,
    avatarColor: target.avatarColor,
    campus: target.campus,
    status: viewer.role !== "STUDENT" ? target.status : undefined,
  };
  if (!full) return { ...base, limited: true, visibility: target.visibility };

  const contacts = parseJson<Record<string, string>>(target.contactLinks, {});
  const hasContacts = Object.values(contacts).some(Boolean);
  return {
    ...toCard(target),
    limited: false,
    communities: target.memberships.map((m) => ({ id: m.community.id, name: m.community.name, emoji: m.community.emoji, slug: m.community.slug })),
    // Contact links are revealed ONLY to accepted connections (or self)
    contacts: connected || viewer.id === target.id ? contacts : null,
    contactsLocked: !(connected || viewer.id === target.id) && hasContacts,
  };
}

/**
 * Everyone the viewer may be recommended / discover.
 * Hard privacy & safety filters run here, before any scoring.
 */
export async function candidatePool(viewer: User, opts: { excludeConnected?: boolean } = {}) {
  const blocked = await blockedIds(viewer.id);
  const connected = opts.excludeConnected ? await connectedIds(viewer.id) : new Set<string>();
  const myCommunities = (await prisma.communityMember.findMany({ where: { userId: viewer.id } })).map((m) => m.communityId);

  const users = await prisma.user.findMany({
    where: {
      id: { notIn: [viewer.id, ...blocked, ...connected] },
      verified: true,
      onboarded: true,
      role: "STUDENT",
      status: { in: ["ACTIVE", "MSG_RESTRICTED"] },
      visibility: { in: ["VERIFIED", "COMMUNITIES"] },
      ...(viewer.crossCampus ? { crossCampus: true } : { campus: viewer.campus }),
    },
    include: fullUserInclude,
  });

  return users.filter(
    (u) =>
      (u.crossCampus || u.campus === viewer.campus) &&
      (u.visibility === "VERIFIED" || u.memberships.some((m) => myCommunities.includes(m.communityId))),
  );
}

export async function loadFullUser(id: string) {
  return prisma.user.findUniqueOrThrow({ where: { id }, include: fullUserInclude });
}
