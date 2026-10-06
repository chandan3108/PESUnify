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

/**
 * Resolves whether to display a student's real name or anonymous username based on privacy settings.
 */
export function resolveDisplayName(
  target: { id: string; name: string; username?: string | null; namePrivacy?: string | null },
  viewerId?: string,
  connected: boolean = false
): { displayName: string; username: string | null; namePrivacy: string; isPseudonymous: boolean } {
  const isSelf = viewerId === target.id;
  const privacy = target.namePrivacy || "REAL_NAME";
  const username = target.username || null;

  if (isSelf) {
    return {
      displayName: target.name,
      username,
      namePrivacy: privacy,
      isPseudonymous: false,
    };
  }

  if (privacy === "REAL_NAME") {
    return {
      displayName: target.name,
      username,
      namePrivacy: privacy,
      isPseudonymous: false,
    };
  }

  if (privacy === "CONNECTIONS_ONLY") {
    if (connected) {
      return {
        displayName: target.name,
        username,
        namePrivacy: privacy,
        isPseudonymous: false,
      };
    }
    const pseudo = username ? `@${username}` : target.name.split(" ")[0];
    return {
      displayName: pseudo,
      username,
      namePrivacy: privacy,
      isPseudonymous: true,
    };
  }

  // privacy === "USERNAME"
  const pseudo = username ? `@${username}` : target.name.split(" ")[0];
  return {
    displayName: pseudo,
    username,
    namePrivacy: privacy,
    isPseudonymous: true,
  };
}

/**
 * Privacy / Audience Filter for an Interest or Skill.
 * Enforces server-side masking based on viewer context and combinations.
 */
export function isVisibleToViewer(
  item: { audience?: string; audienceYears?: string; audienceSameDept?: boolean },
  target: { id: string; semester: number; department: string },
  viewer?: { id: string; semester: number; department: string; role: string },
  connected: boolean = false
): boolean {
  if (!viewer) return item.audience === "EVERYONE" || !item.audience;
  if (viewer.id === target.id) return true;
  if (viewer.role !== "STUDENT") return true; // Admins & mods see all
  const audience = item.audience || "EVERYONE";
  if (audience === "ONLY_ME") return false;
  if (audience === "EVERYONE") return true;
  if (audience === "CONNECTIONS") return connected;

  const targetYear = Math.ceil(target.semester / 2);
  const viewerYear = Math.ceil(viewer.semester / 2);

  if (audience === "SAME_YEAR") return targetYear === viewerYear;
  if (audience === "SAME_DEPT") return viewer.department === target.department;

  // CUSTOM or SPECIFIC_YEARS: multi-criteria combination (years + department)
  const allowedYears = parseJson<string[]>(item.audienceYears || "[]", []).map(String);
  if (allowedYears.length > 0 && !allowedYears.includes(String(viewerYear))) {
    return false;
  }

  if (item.audienceSameDept && viewer.department !== target.department) {
    return false;
  }

  return true;
}

export function toMatchProfile(u: FullUser, viewer?: FullUser, connected: boolean = false): MatchProfile {
  const visibleInterests = viewer
    ? u.interests.filter((i) => isVisibleToViewer(i, u, viewer, connected))
    : u.interests.filter((i) => i.audience !== "ONLY_ME");
  const visibleSkills = viewer
    ? u.skills.filter((s) => isVisibleToViewer(s, u, viewer, connected))
    : u.skills.filter((s) => s.audience !== "ONLY_ME");

  return {
    id: u.id,
    interests: visibleInterests.map((i) => i.tag.name),
    skills: visibleSkills.map((s) => s.tag.name),
    lookingFor: parseJson<string[]>(u.lookingFor, []),
    communities: u.memberships.map((m) => m.community.name),
    department: u.department,
    semester: u.semester,
  };
}

export function toCandidate(u: FullUser, viewer?: FullUser, connected: boolean = false): Candidate {
  const visibleInterests = viewer
    ? u.interests.filter((i) => isVisibleToViewer(i, u, viewer, connected))
    : u.interests.filter((i) => i.audience !== "ONLY_ME");
  const visibleSkills = viewer
    ? u.skills.filter((s) => isVisibleToViewer(s, u, viewer, connected))
    : u.skills.filter((s) => s.audience !== "ONLY_ME");

  return {
    id: u.id,
    interests: visibleInterests.map((i) => i.tag.name),
    skills: visibleSkills.map((s) => ({ name: s.tag.name, level: s.level })),
    lookingFor: parseJson<string[]>(u.lookingFor, []),
  };
}

/** Safe profile card respecting interest & skill audience masking and name privacy */
export function toCard(u: FullUser, viewer?: User, connected: boolean = false) {
  const isSelf = viewer ? viewer.id === u.id : false;
  const { displayName, username, namePrivacy, isPseudonymous } = resolveDisplayName(u, viewer?.id, connected);

  const filteredInterests = viewer
    ? u.interests.filter((i) => isVisibleToViewer(i, u, viewer, connected))
    : u.interests.filter((i) => (i.audience || "EVERYONE") === "EVERYONE");
  const filteredSkills = viewer
    ? u.skills.filter((s) => isVisibleToViewer(s, u, viewer, connected))
    : u.skills.filter((s) => (s.audience || "EVERYONE") === "EVERYONE");

  return {
    id: u.id,
    name: displayName,
    realName: isSelf || (connected && u.namePrivacy === "CONNECTIONS_ONLY") ? u.name : undefined,
    username,
    namePrivacy: isSelf ? namePrivacy : undefined,
    isPseudonymous,
    verified: u.verified,
    department: u.department,
    semester: u.semester,
    campus: u.campus,
    avatarColor: u.avatarColor,
    bio: u.bio,
    role: u.role,
    interests: filteredInterests.map((i) => ({
      name: i.tag.name,
      emoji: i.tag.emoji,
      level: i.level ?? 1, // 1: Curious, 2: Active, 3: Devoted
      audience: isSelf ? i.audience : undefined,
      audienceYears: isSelf ? parseJson<string[]>(i.audienceYears, []) : undefined,
      audienceSameDept: isSelf ? i.audienceSameDept : undefined,
    })),
    skills: filteredSkills.map((s) => ({
      name: s.tag.name,
      level: s.level ?? 1, // 1: Beginner, 2: Intermediate, 3: Advanced
      audience: isSelf ? s.audience : undefined,
      audienceYears: isSelf ? parseJson<string[]>(s.audienceYears, []) : undefined,
      audienceSameDept: isSelf ? s.audienceSameDept : undefined,
    })),
    lookingFor: parseJson<string[]>(u.lookingFor, []),
  };
}

export const tinyUser = (
  u: Pick<User, "id" | "name" | "avatarColor"> & { username?: string | null; namePrivacy?: string | null },
  viewerId?: string,
  connected: boolean = false
) => {
  const { displayName, username, isPseudonymous } = resolveDisplayName(u, viewerId, connected);
  return {
    id: u.id,
    name: displayName,
    username,
    isPseudonymous,
    avatarColor: u.avatarColor,
  };
};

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
  const isSelf = viewer.id === target.id;
  const isStaff = viewer.role !== "STUDENT";
  const { displayName, username, namePrivacy, isPseudonymous } = resolveDisplayName(target, viewer.id, connected);

  const base = {
    id: target.id,
    name: displayName,
    username,
    namePrivacy: isSelf ? namePrivacy : undefined,
    isPseudonymous,
    verified: target.verified,
    avatarColor: target.avatarColor,
    campus: target.campus,
    status: isStaff ? target.status : undefined,
  };
  if (!full) return { ...base, limited: true, visibility: target.visibility };

  const contacts = parseJson<Record<string, string>>(target.contactLinks, {});
  const hasContacts = Object.values(contacts).some(Boolean);

  // Fetch permitted showcase items
  const showcaseWhere: Prisma.ShowcaseItemWhereInput = {
    userId: target.id,
    ...(isSelf || isStaff
      ? {}
      : connected
      ? { visibility: { in: ["EVERYONE", "CONNECTIONS"] } }
      : { visibility: "EVERYONE" }),
  };

  const showcaseItems = await prisma.showcaseItem.findMany({
    where: showcaseWhere,
    orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  });

  return {
    ...toCard(target, viewer, connected),
    limited: false,
    communities: target.memberships.map((m) => ({
      id: m.community.id,
      name: m.community.name,
      emoji: m.community.emoji,
      slug: m.community.slug,
      level: m.level ?? 1,
      role: m.role,
    })),
    showcase: showcaseItems.map((item) => ({
      ...item,
      skills: parseJson<string[]>(item.skills, []),
    })),
    // Contact links are revealed ONLY to accepted connections (or self)
    contacts: connected || isSelf ? contacts : null,
    contactsLocked: !(connected || isSelf) && hasContacts,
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
