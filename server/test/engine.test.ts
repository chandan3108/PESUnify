import { describe, it, expect } from "vitest";
import { matchScore, jaccard } from "../src/engine/matchScore.js";
import { fitForSlot, suggestForTeam } from "../src/engine/teamMatcher.js";
import { parseIntentRules } from "../src/engine/intentParser.js";
import { escalate, LADDER } from "../src/engine/moderation.js";

describe("Algorithm 1: matchScore & Jaccard", () => {
  it("calculates jaccard correctly", () => {
    expect(jaccard(["AI", "Gaming"], ["AI", "Gaming"])).toBe(1);
    expect(jaccard(["AI"], ["Gaming"])).toBe(0);
    expect(jaccard(["AI", "Gaming"], ["AI"])).toBe(0.5);
  });

  it("produces 100% for identical profiles", () => {
    const p1 = {
      id: "u1",
      interests: ["AI", "Gaming"],
      skills: ["Python", "C++"],
      lookingFor: ["HACKATHON"],
      communities: ["AI Club"],
      department: "CSE",
      semester: 4,
    };
    const res = matchScore(p1, p1);
    expect(res.score).toBe(100);
    expect(res.reasons.length).toBeGreaterThan(0);
  });

  it("produces 0% for completely disjoint profiles", () => {
    const p1 = {
      id: "u1",
      interests: ["Anime"],
      skills: ["Blender"],
      lookingFor: ["FRIENDS"],
      communities: ["Anime"],
      department: "CSE",
      semester: 2,
    };
    const p2 = {
      id: "u2",
      interests: ["Fitness"],
      skills: ["Java"],
      lookingFor: ["STUDY"],
      communities: ["Fitness"],
      department: "ECE",
      semester: 6,
    };
    const res = matchScore(p1, p2);
    expect(res.score).toBe(0);
    expect(res.reasons.length).toBe(0);
  });
});

describe("Algorithm 2: Team Matcher", () => {
  it("ranks complementary candidate higher than duplicate candidate", () => {
    const team = {
      tags: ["AI", "Hackathons"],
      memberSkills: ["Python", "Machine Learning"], // Team already has Python/ML
      slots: [
        {
          id: "s1",
          role: "UI/UX Designer",
          skills: ["UI/UX", "Figma"],
          open: 1,
        },
      ],
    };

    const candDesigner = {
      id: "cand1",
      interests: ["AI", "Design"],
      skills: [
        { name: "UI/UX", level: 3 },
        { name: "Figma", level: 3 },
      ],
      lookingFor: ["HACKATHON"],
    };

    const candDuplicateMl = {
      id: "cand2",
      interests: ["AI"],
      skills: [
        { name: "Python", level: 3 },
        { name: "Machine Learning", level: 3 },
      ],
      lookingFor: ["HACKATHON"],
    };

    const fitDesigner = fitForSlot(candDesigner, team.slots[0], team);
    const fitDuplicate = fitForSlot(candDuplicateMl, team.slots[0], team);

    expect(fitDesigner.matchedSkills).toContain("UI/UX");
    expect(fitDesigner.fit).toBeGreaterThan(fitDuplicate.fit);
    expect(fitDuplicate.matchedSkills.length).toBe(0);
  });
});

describe("Algorithm 3: Intent Parser (Rules)", () => {
  it("extracts have, need, domains and goals from query", () => {
    const query = "I want to build an AI game for a hackathon. I know Python and ML but need Blender and Unity";
    const parsed = parseIntentRules(query);

    expect(parsed.goals).toContain("HACKATHON");
    expect(parsed.domains).toContain("AI");
    expect(parsed.domains).toContain("Game Development");
    expect(parsed.have).toContain("Python");
    expect(parsed.have).toContain("Machine Learning");
    expect(parsed.need).toContain("Blender");
    expect(parsed.need).toContain("Unity");
  });
});

describe("Safety & Moderation: Escalation Ladder", () => {
  it("escalates correctly through strikes", () => {
    expect(escalate(1).action).toBe("WARN");
    expect(escalate(2).action).toBe("RESTRICT");
    expect(escalate(3).action).toBe("SUSPEND");
    expect(escalate(4).action).toBe("BAN");
    expect(escalate(10).action).toBe("BAN");
  });
});
