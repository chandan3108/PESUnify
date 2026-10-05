// AI Team Matcher — ranks candidates by how well they fill a team's *missing* skills.
import { intersect, jaccard } from "./matchScore.js";

export interface Candidate {
  id: string;
  interests: string[];
  skills: { name: string; level: number }[];
  lookingFor: string[];
}

export interface OpenSlot {
  id: string;
  role: string;
  skills: string[];
  open: number; // remaining seats
}

export interface TeamContext {
  tags: string[]; // domain interests of the project
  memberSkills: string[]; // skills already present in the team
  slots: OpenSlot[];
}

export interface SlotSuggestion {
  candidateId: string;
  fit: number; // 0..100
  matchedSkills: string[];
  reasons: string[];
}

export const TEAM_WEIGHTS = { coverage: 0.5, interests: 0.25, goal: 0.15, level: 0.1 };

export function fitForSlot(c: Candidate, slot: OpenSlot, team: TeamContext): SlotSuggestion {
  const candSkills = c.skills.map((s) => s.name);
  // Skills the team still lacks for this slot — complementary, not duplicate.
  const missing = slot.skills.filter((s) => !team.memberSkills.includes(s));
  const target = missing.length ? missing : slot.skills;
  const matched = intersect(candSkills, target);
  const coverage = target.length ? matched.length / target.length : 0;

  const interestSim = jaccard(c.interests, team.tags);
  const goal = c.lookingFor.includes("HACKATHON") || c.lookingFor.includes("PROJECT") ? 1 : 0;
  const levels = c.skills.filter((s) => matched.includes(s.name)).map((s) => s.level);
  const level = levels.length ? levels.reduce((a, b) => a + b, 0) / levels.length / 3 : 0;

  // Small penalty for candidates who only duplicate what the team already has.
  const redundancy = candSkills.length ? intersect(candSkills, team.memberSkills).length / candSkills.length : 0;

  let fit =
    TEAM_WEIGHTS.coverage * coverage +
    TEAM_WEIGHTS.interests * interestSim +
    TEAM_WEIGHTS.goal * goal +
    TEAM_WEIGHTS.level * level -
    0.1 * redundancy;
  if (coverage === 0) fit *= 0.3; // must actually bring a needed skill
  fit = Math.max(0, Math.min(1, fit));

  const reasons: string[] = [];
  if (matched.length) reasons.push(`Has ${matched.join(", ")} — fills ${slot.role}`);
  const sharedInterests = intersect(c.interests, team.tags);
  if (sharedInterests.length) reasons.push(`Into ${sharedInterests.slice(0, 3).join(", ")}`);
  if (goal) reasons.push("Looking for a team");

  return { candidateId: c.id, fit: Math.round(fit * 100), matchedSkills: matched, reasons };
}

export function suggestForTeam(candidates: Candidate[], team: TeamContext, perSlot = 5) {
  return team.slots
    .filter((s) => s.open > 0)
    .map((slot) => ({
      slotId: slot.id,
      role: slot.role,
      suggestions: candidates
        .map((c) => fitForSlot(c, slot, team))
        .filter((s) => s.matchedSkills.length > 0)
        .sort((a, b) => b.fit - a.fit)
        .slice(0, perSlot),
    }));
}

/** Generic ranking used by "Find Your People": who has the skills I need? */
export function rankBySkills(candidates: Candidate[], needed: string[], domain: string[], have: string[]) {
  const slot: OpenSlot = { id: "intent", role: "your project", skills: needed, open: 1 };
  const ctx: TeamContext = { tags: domain, memberSkills: have, slots: [slot] };
  return candidates
    .map((c) => fitForSlot(c, slot, ctx))
    .filter((s) => s.matchedSkills.length > 0)
    .sort((a, b) => b.fit - a.fit);
}
