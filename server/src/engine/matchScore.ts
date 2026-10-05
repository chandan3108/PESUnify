// Connection Match % — explainable weighted Jaccard similarity.

export interface MatchProfile {
  id: string;
  interests: string[];
  skills: string[];
  lookingFor: string[];
  communities: string[]; // community names
  department: string;
  semester: number;
}

export interface MatchResult {
  score: number; // 0..100 display score
  raw: number; // 0..100 raw weighted score
  reasons: string[];
  shared: { interests: string[]; skills: string[]; goals: string[]; communities: string[] };
}

export const WEIGHTS = { interests: 0.4, skills: 0.2, goals: 0.25, communities: 0.1, academic: 0.05 };

export function jaccard(a: string[], b: string[]): number {
  const A = new Set(a);
  const B = new Set(b);
  if (A.size === 0 && B.size === 0) return 0;
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}

export const intersect = (a: string[], b: string[]) => {
  const B = new Set(b);
  return [...new Set(a)].filter((x) => B.has(x));
};

const GOAL_LABEL: Record<string, string> = {
  FRIENDS: "making friends", STUDY: "study partners", HACKATHON: "hackathon teammates",
  PROJECT: "project teammates", CLUBS: "club members", EVENTS: "event buddies",
  MENTOR: "mentors", TEACH: "teaching others", CHAT: "casual conversations",
};

const list = (xs: string[], n = 3) =>
  xs.length <= n ? xs.join(", ") : `${xs.slice(0, n).join(", ")} +${xs.length - n}`;

export function matchScore(a: MatchProfile, b: MatchProfile): MatchResult {
  const jI = jaccard(a.interests, b.interests);
  const jS = jaccard(a.skills, b.skills);
  const jG = jaccard(a.lookingFor, b.lookingFor);
  const jC = jaccard(a.communities, b.communities);
  const academic = (a.department === b.department ? 0.6 : 0) + (a.semester === b.semester ? 0.4 : 0);

  const raw =
    100 *
    (WEIGHTS.interests * jI +
      WEIGHTS.skills * jS +
      WEIGHTS.goals * jG +
      WEIGHTS.communities * jC +
      WEIGHTS.academic * academic);

  // Jaccard values are naturally small; a sqrt curve maps them to intuitive percentages.
  const score = Math.min(99, Math.round(100 * Math.sqrt(raw / 100)));

  const shared = {
    interests: intersect(a.interests, b.interests),
    skills: intersect(a.skills, b.skills),
    goals: intersect(a.lookingFor, b.lookingFor),
    communities: intersect(a.communities, b.communities),
  };

  const reasons: string[] = [];
  if (shared.interests.length) reasons.push(`You both like ${list(shared.interests)}`);
  if (shared.goals.length) reasons.push(`Both looking for ${list(shared.goals.map((g) => GOAL_LABEL[g] ?? g), 2)}`);
  if (shared.skills.length) reasons.push(`Shared skills: ${list(shared.skills)}`);
  if (shared.communities.length) reasons.push(`Both in ${list(shared.communities, 2)}`);
  if (a.department === b.department) reasons.push(`Same department (${a.department})`);

  return { score: identical(a, b) ? 100 : score, raw: Math.round(raw * 10) / 10, reasons, shared };
}

function identical(a: MatchProfile, b: MatchProfile) {
  const eq = (x: string[], y: string[]) => x.length > 0 && jaccard(x, y) === 1;
  return eq(a.interests, b.interests) && eq(a.skills, b.skills) && eq(a.lookingFor, b.lookingFor) &&
    jaccard(a.communities, b.communities) === (a.communities.length ? 1 : 0) &&
    a.department === b.department && a.semester === b.semester;
}
