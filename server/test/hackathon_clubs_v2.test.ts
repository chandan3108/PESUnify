import { describe, it, expect, beforeAll } from "vitest";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

describe("V2 Hackathon & Club Integration Suite", () => {
  it("verifies hackathons are returned when filtering by kind=HACKATHON or isHackathon=true", async () => {
    const hackathons = await prisma.event.findMany({
      where: {
        AND: [
          { status: "APPROVED" },
          { OR: [{ kind: "HACKATHON" }, { isHackathon: true }] },
        ],
      },
      include: { club: true },
    });

    expect(hackathons.length).toBeGreaterThanOrEqual(3);
    const titles = hackathons.map((h) => h.title);
    expect(titles).toContain("PESU AI Genesis Hackathon 2026");
    expect(titles).toContain("PES Web3 & FinTech Buildathon 2026");
    expect(titles).toContain("Smart Campus IoT & Hardware Hack 2026");
  });

  it("verifies free agent status and quick invite availability", async () => {
    // Find AI Genesis Hackathon
    const hack = await prisma.event.findFirstOrThrow({
      where: { title: "PESU AI Genesis Hackathon 2026" },
      include: { participants: { include: { user: true } }, teams: { include: { slots: true } } },
    });

    // Check participants looking for team
    const freeAgents = hack.participants.filter((p) => p.lookingForTeam);
    expect(freeAgents.length).toBeGreaterThanOrEqual(1);

    const priya = freeAgents.find((p) => p.user.name === "Priya Rao");
    expect(priya).toBeDefined();
    expect(priya?.teamRole).toContain("UI/UX");
    expect(priya?.teamBio).toBeTruthy();

    // Check NeuroAI team has open slots for quick invite
    const neuroTeam = hack.teams.find((t) => t.name === "NeuroAI");
    expect(neuroTeam).toBeDefined();
    expect(neuroTeam?.slots.length).toBe(3);
  });

  it("verifies club following and follower relations", async () => {
    const dsc = await prisma.club.findFirstOrThrow({
      where: { slug: "dsc-pesu" },
      include: { followers: true, highlights: true },
    });

    expect(dsc.followers.length).toBeGreaterThanOrEqual(1);
    expect(dsc.highlights.length).toBeGreaterThanOrEqual(2);
    expect(dsc.highlights[0].title).toContain("DevFest");
  });

  it("verifies creating and managing club highlights", async () => {
    const acm = await prisma.club.findFirstOrThrow({ where: { slug: "acm-pesu" } });

    const highlight = await prisma.clubHighlight.create({
      data: {
        clubId: acm.id,
        title: "Test ICPC Bronze Medal",
        description: "Test achievement description",
        category: "ACHIEVEMENT",
        order: 99,
      },
    });

    expect(highlight.id).toBeDefined();

    // Clean up
    await prisma.clubHighlight.delete({ where: { id: highlight.id } });
  });

  it("verifies club creation with proof URLs and president role assignment", async () => {
    const creator = await prisma.user.findFirstOrThrow({ where: { email: "chandu@pesu.pes.edu" } });

    const testClub = await prisma.club.create({
      data: {
        name: "Test Autonomous Aerial Systems",
        slug: "test-aas-club",
        tagline: "Building autonomous fixed-wing drones and quadcopters",
        description: "Student aerospace robotics and telemetry society",
        category: "TECH",
        campus: "RR",
        verified: false,
        proofUrls: JSON.stringify(["https://example.com/dean_approval.pdf"]),
        members: {
          create: {
            userId: creator.id,
            role: "PRESIDENT",
            title: "Founder & President",
            canManage: true,
          },
        },
      },
      include: { members: true },
    });

    expect(testClub.verified).toBe(false);
    expect(testClub.members.length).toBe(1);
    expect(testClub.members[0].role).toBe("PRESIDENT");
    expect(testClub.members[0].canManage).toBe(true);

    // Clean up test club
    await prisma.clubMember.deleteMany({ where: { clubId: testClub.id } });
    await prisma.club.delete({ where: { id: testClub.id } });
  });
});
