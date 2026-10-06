import { describe, it, expect } from "vitest";
import { isVisibleToViewer } from "../src/profiles.js";

describe("V2 Audience Masking (Interest & Skill Privacy)", () => {
  const targetUser = {
    id: "user_chandu",
    semester: 4, // 2nd year (ceil(4/2) = 2)
    department: "CSE",
  };

  it("permits EVERYONE audience to all viewers", () => {
    const item = { audience: "EVERYONE" };
    const viewer2ndYear = { id: "user_aarav", semester: 4, department: "ECE", role: "STUDENT" };
    expect(isVisibleToViewer(item, targetUser, viewer2ndYear)).toBe(true);
  });

  it("masks SPECIFIC_YEARS from students in other academic years", () => {
    const item = {
      audience: "SPECIFIC_YEARS",
      audienceYears: JSON.stringify(["3", "4"]), // Only 3rd and 4th years
    };

    const viewer2ndYear = { id: "user_aarav", semester: 4, department: "CSE", role: "STUDENT" };
    const viewer3rdYear = { id: "user_priya", semester: 6, department: "CSE", role: "STUDENT" };

    // 2nd year viewer should NOT see it
    expect(isVisibleToViewer(item, targetUser, viewer2ndYear)).toBe(false);

    // 3rd year viewer SHOULD see it
    expect(isVisibleToViewer(item, targetUser, viewer3rdYear)).toBe(true);
  });

  it("masks CONNECTIONS from students who are not accepted connections", () => {
    const item = { audience: "CONNECTIONS" };
    const stranger = { id: "user_stranger", semester: 4, department: "CSE", role: "STUDENT" };

    expect(isVisibleToViewer(item, targetUser, stranger, false)).toBe(false);
    expect(isVisibleToViewer(item, targetUser, stranger, true)).toBe(true);
  });

  it("masks SAME_DEPT from students in other academic departments", () => {
    const item = { audience: "SAME_DEPT" };
    const eceStudent = { id: "user_ece", semester: 4, department: "ECE", role: "STUDENT" };
    const cseStudent = { id: "user_cse", semester: 4, department: "CSE", role: "STUDENT" };

    expect(isVisibleToViewer(item, targetUser, eceStudent)).toBe(false);
    expect(isVisibleToViewer(item, targetUser, cseStudent)).toBe(true);
  });

  it("hides ONLY_ME from other students but shows to target themselves and admin", () => {
    const item = { audience: "ONLY_ME" };
    const otherStudent = { id: "user_other", semester: 4, department: "CSE", role: "STUDENT" };
    const selfViewer = { id: "user_chandu", semester: 4, department: "CSE", role: "STUDENT" };
    const adminViewer = { id: "user_admin", semester: 8, department: "CSE", role: "ADMIN" };

    expect(isVisibleToViewer(item, targetUser, otherStudent)).toBe(false);
    expect(isVisibleToViewer(item, targetUser, selfViewer)).toBe(true);
    expect(isVisibleToViewer(item, targetUser, adminViewer)).toBe(true);
  });
});

describe("V2 Reddit Hot Ranking Score", () => {
  function hotScore(score: number, createdAtMs: number, epochMs = 1704067200000): number {
    const order = Math.log10(Math.max(Math.abs(score), 1));
    const sign = score > 0 ? 1 : score < 0 ? -1 : 0;
    const seconds = (createdAtMs - epochMs) / 1000;
    return sign * order + seconds / 45000;
  }

  it("ranks a high-scoring post higher when created at the same time", () => {
    const now = Date.now();
    const high = hotScore(15, now);
    const low = hotScore(1, now);
    expect(high).toBeGreaterThan(low);
  });

  it("ranks a newer post with moderate votes higher than an older post with identical votes", () => {
    const now = Date.now();
    const twoDaysAgo = now - 2 * 86400 * 1000;
    const newerPost = hotScore(5, now);
    const olderPost = hotScore(5, twoDaysAgo);
    expect(newerPost).toBeGreaterThan(olderPost);
  });
});
