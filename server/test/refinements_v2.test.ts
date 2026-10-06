import { describe, it, expect } from "vitest";
import { resolveDisplayName, isVisibleToViewer } from "../src/profiles.js";

describe("Privacy & Anonymity Engine", () => {
  const dummyUser = {
    id: "user-1",
    name: "Tanmay Deshmukh",
    username: "tanmay_dev",
    namePrivacy: "USERNAME",
  };

  it("resolves username handle when namePrivacy is USERNAME", () => {
    const res = resolveDisplayName(dummyUser, "viewer-1", false);
    expect(res.displayName).toBe("@tanmay_dev");
    expect(res.isPseudonymous).toBe(true);
    expect(res.username).toBe("tanmay_dev");
  });

  it("resolves real name when viewing own profile in USERNAME mode", () => {
    const res = resolveDisplayName(dummyUser, "user-1", false);
    expect(res.displayName).toBe("Tanmay Deshmukh");
    expect(res.isPseudonymous).toBe(false);
  });

  it("handles CONNECTIONS_ONLY privacy correctly for strangers vs connected peers", () => {
    const connUser = {
      id: "user-2",
      name: "Sneha Nair",
      username: "sneha_n",
      namePrivacy: "CONNECTIONS_ONLY",
    };

    // Stranger (not connected)
    const strangerView = resolveDisplayName(connUser, "viewer-stranger", false);
    expect(strangerView.displayName).toBe("@sneha_n");
    expect(strangerView.isPseudonymous).toBe(true);

    // Connected peer
    const peerView = resolveDisplayName(connUser, "viewer-connected", true);
    expect(peerView.displayName).toBe("Sneha Nair");
    expect(peerView.isPseudonymous).toBe(false);
  });
});

describe("Multi-Criteria Audience Masking", () => {
  const targetStudent: any = {
    id: "target-1",
    name: "Chandan N.",
    department: "CSE",
    semester: 4, // 2nd year
    role: "STUDENT",
  };

  const maskedInterest: any = {
    audience: "SPECIFIC_AUDIENCE",
    audienceYears: JSON.stringify(["2"]), // only 2nd years
    audienceSameDept: true, // and must be same department
  };

  it("allows 2nd year student from CSE (same dept) to view", () => {
    const viewerSameYearSameDept: any = {
      id: "viewer-1",
      department: "CSE",
      semester: 4, // 2nd year
      role: "STUDENT",
    };
    const visible = isVisibleToViewer(maskedInterest, targetStudent, viewerSameYearSameDept);
    expect(visible).toBe(true);
  });

  it("blocks 2nd year student from ECE (different dept)", () => {
    const viewerSameYearDiffDept: any = {
      id: "viewer-2",
      department: "ECE",
      semester: 4, // 2nd year
      role: "STUDENT",
    };
    const visible = isVisibleToViewer(maskedInterest, targetStudent, viewerSameYearDiffDept);
    expect(visible).toBe(false);
  });

  it("blocks 3rd year student from CSE (different year)", () => {
    const viewerDiffYearSameDept: any = {
      id: "viewer-3",
      department: "CSE",
      semester: 6, // 3rd year
      role: "STUDENT",
    };
    const visible = isVisibleToViewer(maskedInterest, targetStudent, viewerDiffYearSameDept);
    expect(visible).toBe(false);
  });

  it("allows admins to view regardless of department or year", () => {
    const adminViewer: any = {
      id: "admin-1",
      department: "ADMIN",
      semester: 8,
      role: "ADMIN",
    };
    const visible = isVisibleToViewer(maskedInterest, targetStudent, adminViewer);
    expect(visible).toBe(true);
  });
});
