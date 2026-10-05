import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { hashSrn } from "../src/lib.js";
import { INTERESTS, SKILLS } from "../src/taxonomy.js";

const prisma = new PrismaClient();

const PASSWORD_HASH = bcrypt.hashSync("demo1234", 10);

async function main() {
  console.log("🌱 Cleaning database...");
  await prisma.moderationAction.deleteMany();
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.chatMember.deleteMany();
  await prisma.chatRoom.deleteMany();
  await prisma.resourceRating.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.teamRequest.deleteMany();
  await prisma.teamMember.deleteMany();
  await prisma.teamSlot.deleteMany();
  await prisma.team.deleteMany();
  await prisma.eventParticipant.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.post.deleteMany();
  await prisma.event.deleteMany();
  await prisma.communityMember.deleteMany();
  await prisma.community.deleteMany();
  await prisma.block.deleteMany();
  await prisma.connection.deleteMany();
  await prisma.userSkill.deleteMany();
  await prisma.userInterest.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.otpCode.deleteMany();
  await prisma.user.deleteMany();

  console.log("🏷️  Seeding tags...");
  const tagMap = new Map<string, string>(); // name -> id

  for (const item of INTERESTS) {
    const t = await prisma.tag.create({
      data: { name: item.name, kind: "INTEREST", emoji: item.emoji },
    });
    tagMap.set(item.name, t.id);
  }

  for (const name of SKILLS) {
    const t = await prisma.tag.create({
      data: { name, kind: "SKILL", emoji: "⚡" },
    });
    tagMap.set(name, t.id);
  }

  console.log("👥 Seeding key personas...");

  // 1. Chandu (Logged in user for Demo Window Left)
  const chandu = await prisma.user.create({
    data: {
      name: "Chandan N.",
      email: "chandu@pesu.pes.edu",
      srnHash: hashSrn("PES1UG23CS101"),
      passwordHash: PASSWORD_HASH,
      department: "CSE",
      semester: 4,
      campus: "RR",
      role: "STUDENT",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      avatarColor: "#6366f1",
      bio: "Creative tech enthusiast. Interested in AI agent workflows, game engines, and graphics programming.",
      lookingFor: JSON.stringify(["HACKATHON", "PROJECT", "FRIENDS"]),
      contactLinks: JSON.stringify({
        github: "https://github.com/chandann",
        discord: "chandu#4092",
        linkedin: "https://linkedin.com/in/chandann",
      }),
    },
  });

  const chanduInterests = ["AI", "Game Development", "Anime", "Coding", "Hackathons"];
  const chanduSkills = [
    { name: "Python", level: 3 },
    { name: "Blender", level: 2 },
    { name: "Machine Learning", level: 3 },
    { name: "C++", level: 2 },
  ];
  for (const i of chanduInterests) {
    await prisma.userInterest.create({ data: { userId: chandu.id, tagId: tagMap.get(i)! } });
  }
  for (const s of chanduSkills) {
    await prisma.userSkill.create({ data: { userId: chandu.id, tagId: tagMap.get(s.name)!, level: s.level } });
  }

  // 2. Aarav Sharma (High interest match ~84%, Window Right Persona)
  const aarav = await prisma.user.create({
    data: {
      name: "Aarav Sharma",
      email: "aarav@pesu.pes.edu",
      srnHash: hashSrn("PES1UG23CS102"),
      passwordHash: PASSWORD_HASH,
      department: "CSE",
      semester: 4,
      campus: "RR",
      role: "STUDENT",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      avatarColor: "#06b6d4",
      bio: "Game developer & AI tinkerer. Building procedural generation systems in Unity and Godot.",
      lookingFor: JSON.stringify(["HACKATHON", "FRIENDS", "PROJECT"]),
      contactLinks: JSON.stringify({
        discord: "aarav_dev",
        github: "https://github.com/aaravs",
      }),
    },
  });

  const aaravInterests = ["AI", "Game Development", "Gaming", "Anime", "Hackathons"];
  const aaravSkills = [
    { name: "Unity", level: 3 },
    { name: "C++", level: 3 },
    { name: "Python", level: 2 },
    { name: "Backend", level: 2 },
  ];
  for (const i of aaravInterests) {
    await prisma.userInterest.create({ data: { userId: aarav.id, tagId: tagMap.get(i)! } });
  }
  for (const s of aaravSkills) {
    await prisma.userSkill.create({ data: { userId: aarav.id, tagId: tagMap.get(s.name)!, level: s.level } });
  }

  // 3. Priya Rao (Complementary match: UI/UX, React, Figma for Hackathon team)
  const priya = await prisma.user.create({
    data: {
      name: "Priya Rao",
      email: "priya@pesu.pes.edu",
      srnHash: hashSrn("PES1UG23EC103"),
      passwordHash: PASSWORD_HASH,
      department: "ECE",
      semester: 4,
      campus: "RR",
      role: "STUDENT",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      avatarColor: "#ec4899",
      bio: "Product designer and design systems specialist. I turn complex logic into clean user journeys.",
      lookingFor: JSON.stringify(["HACKATHON", "PROJECT", "STUDY"]),
      contactLinks: JSON.stringify({
        linkedin: "https://linkedin.com/in/priyarao-ui",
        instagram: "priya_designs",
      }),
    },
  });

  const priyaInterests = ["Design", "Digital Art", "AI", "Hackathons"];
  const priyaSkills = [
    { name: "UI/UX", level: 3 },
    { name: "Figma", level: 3 },
    { name: "React", level: 2 },
    { name: "Illustration", level: 2 },
  ];
  for (const i of priyaInterests) {
    await prisma.userInterest.create({ data: { userId: priya.id, tagId: tagMap.get(i)! } });
  }
  for (const s of priyaSkills) {
    await prisma.userSkill.create({ data: { userId: priya.id, tagId: tagMap.get(s.name)!, level: s.level } });
  }

  // 4. Admin (Moderator Account for Demo Window)
  const admin = await prisma.user.create({
    data: {
      name: "Campus Moderator",
      email: "admin@pesu.pes.edu",
      srnHash: hashSrn("PES1UG20CS001"),
      passwordHash: PASSWORD_HASH,
      department: "CSE",
      semester: 8,
      campus: "RR",
      role: "ADMIN",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      avatarColor: "#8b5cf6",
      bio: "PESU Campus Safety & Community Lead.",
      lookingFor: JSON.stringify(["MENTOR"]),
    },
  });

  // 5. Spammer / Bad actor (for Moderation & Reporting demo)
  const spammer = await prisma.user.create({
    data: {
      name: "Spam Guy",
      email: "spammer@pesu.pes.edu",
      srnHash: hashSrn("PES1UG24CS999"),
      passwordHash: PASSWORD_HASH,
      department: "CSE",
      semester: 2,
      campus: "EC",
      role: "STUDENT",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      strikeCount: 2,
      avatarColor: "#ef4444",
      bio: "crypto trading signals whatsapp group link dm me for quick money",
      lookingFor: JSON.stringify(["CHAT"]),
    },
  });

  // 40 additional realistic students
  const firstNames = [
    "Rohan", "Sneha", "Aditya", "Ananya", "Karthik", "Divya", "Vikram", "Meera",
    "Rahul", "Pooja", "Varun", "Neha", "Siddharth", "Ishita", "Arjun", "Kavya",
    "Gautam", "Tanvi", "Nikhil", "Shreya", "Abhishek", "Lavanya", "Harsh", "Ritu",
    "Deepak", "Aishwarya", "Sameer", "Swati", "Pranav", "Bhavna", "Kiran", "Madhavi",
    "Manoj", "Pallavi", "Suraj", "Sowmya", "Akash", "Preeti", "Tejas", "Sanjana",
  ];
  const lastNames = [
    "Kulkarni", "Deshmukh", "Nair", "Reddy", "Patil", "Iyer", "Menon", "Joshi",
    "Bhat", "Hegde", "Shetty", "Kamath", "Murthy", "Prasad", "Gowda", "Verma",
    "Singh", "Chauhan", "Sen", "Das",
  ];
  const departments = ["CSE", "AIML", "ECE", "ME", "EEE", "BT"];

  const otherUsers: typeof chandu[] = [];

  for (let i = 0; i < firstNames.length; i++) {
    const fn = firstNames[i];
    const ln = lastNames[i % lastNames.length];
    const dept = departments[i % departments.length];
    const sem = (i % 6) + 2;
    const campus = i % 3 === 0 ? "EC" : "RR";
    const u = await prisma.user.create({
      data: {
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@pesu.pes.edu`,
        srnHash: hashSrn(`PES1UG2${sem % 4}${dept.slice(0, 2)}${200 + i}`),
        passwordHash: PASSWORD_HASH,
        department: dept,
        semester: sem,
        campus,
        role: "STUDENT",
        verified: true,
        onboarded: true,
        status: "ACTIVE",
        avatarColor: ["#10b981", "#f59e0b", "#6366f1", "#06b6d4", "#ec4899", "#8b5cf6", "#14b8a6"][i % 7],
        bio: `Student at ${campus} Campus, ${dept} Sem ${sem}. Working on projects and always up for interesting conversations!`,
        lookingFor: JSON.stringify([
          i % 2 === 0 ? "HACKATHON" : "STUDY",
          i % 3 === 0 ? "PROJECT" : "FRIENDS",
          i % 4 === 0 ? "EVENTS" : "CLUBS",
        ]),
      },
    });

    // 4 to 6 unique interests
    const userInts = [...new Set([
      INTERESTS[(i * 3) % INTERESTS.length].name,
      INTERESTS[(i * 5 + 1) % INTERESTS.length].name,
      INTERESTS[(i * 7 + 2) % INTERESTS.length].name,
      INTERESTS[(i * 11 + 3) % INTERESTS.length].name,
    ])];
    for (const iname of userInts) {
      await prisma.userInterest.create({ data: { userId: u.id, tagId: tagMap.get(iname)! } });
    }

    // 3 to 4 unique skills
    const rawSkills = [
      SKILLS[(i * 2) % SKILLS.length],
      SKILLS[(i * 4 + 1) % SKILLS.length],
      SKILLS[(i * 6 + 2) % SKILLS.length],
    ];
    const userSks = [...new Set(rawSkills)].map((name, sIdx) => ({
      name,
      level: ((sIdx + i) % 3) + 1,
    }));
    for (const sk of userSks) {
      await prisma.userSkill.create({ data: { userId: u.id, tagId: tagMap.get(sk.name)!, level: sk.level } });
    }

    otherUsers.push(u);
  }

  console.log("🏛️  Seeding communities...");
  const communitiesData = [
    { name: "Gaming & Esports", slug: "gaming", emoji: "🎮", desc: "For competitive and casual gamers across PESU. PC, console & mobile.", tags: ["Gaming", "Coding"] },
    { name: "Anime & Manga Circle", slug: "anime", emoji: "🎬", desc: "Weekly screenings, discussion threads, manga exchanges and convention trips.", tags: ["Anime", "Japanese Culture", "Movies"] },
    { name: "Artificial Intelligence Club", slug: "ai", emoji: "🤖", desc: "Machine learning research, Kaggle study groups, paper discussions and LLM hackathons.", tags: ["AI", "Coding", "Hackathons"] },
    { name: "Game Dev Collective", slug: "gamedev", emoji: "🕹️", desc: "Indie game development in Unity, Unreal Engine, Godot, Blender and music.", tags: ["Game Development", "Gaming", "Digital Art", "Coding"] },
    { name: "Digital Art & Design", slug: "art", emoji: "🎨", desc: "Concept artists, 3D modelers, UI designers and illustrators sharing feedback.", tags: ["Digital Art", "Design"] },
    { name: "Japanese Learners Club", slug: "japanese", emoji: "🇯🇵", desc: "JLPT study groups, kanji practice, grammar drills and cultural discussions.", tags: ["Japanese Culture", "Books"] },
    { name: "Competitive Programming Hub", slug: "cp", emoji: "🧮", desc: "LeetCode daily challenges, Codeforces contest discussions and DSA prep.", tags: ["Competitive Programming", "Coding"] },
    { name: "Photography & Filmmaking", slug: "photo", emoji: "📸", desc: "Photo walks, editing workshops, color grading and gear talk.", tags: ["Photography", "Movies"] },
    { name: "Fitness & Athletics", slug: "fitness", emoji: "💪", desc: "Gym buddies, running clubs, badminton sessions and sports meetups.", tags: ["Fitness", "Sports"] },
    { name: "Campus Music Society", slug: "music", emoji: "🎵", desc: "Jam sessions, band formations, music production and acoustic nights.", tags: ["Music"] },
    { name: "Robotics & Embedded Systems", slug: "robotics", emoji: "🦾", desc: "Microcontrollers, ROS, PCB design, autonomous rovers and competitions.", tags: ["Robotics", "Coding"] },
    { name: "Automotive & Motorsports", slug: "automotive", emoji: "🏎️", desc: "Car enthusiasts, SAE Formula Student, karting and tech breakdown.", tags: ["Cars"] },
  ];

  const commMap = new Map<string, string>();
  for (const c of communitiesData) {
    const created = await prisma.community.create({
      data: {
        name: c.name,
        slug: c.slug,
        emoji: c.emoji,
        description: c.desc,
        tags: JSON.stringify(c.tags),
      },
    });
    commMap.set(c.slug, created.id);
  }

  // Memberships
  // Chandu in AI, Game Dev, Anime, Gaming
  for (const s of ["ai", "gamedev", "anime", "gaming"]) {
    await prisma.communityMember.create({ data: { userId: chandu.id, communityId: commMap.get(s)! } });
  }
  // Aarav in Game Dev, Gaming, AI
  for (const s of ["gamedev", "gaming", "ai"]) {
    await prisma.communityMember.create({ data: { userId: aarav.id, communityId: commMap.get(s)! } });
  }
  // Priya in Art, AI
  for (const s of ["art", "ai"]) {
    await prisma.communityMember.create({ data: { userId: priya.id, communityId: commMap.get(s)! } });
  }

  // Random memberships for others
  for (let idx = 0; idx < otherUsers.length; idx++) {
    const u = otherUsers[idx];
    const slugs = [communitiesData[idx % communitiesData.length].slug, communitiesData[(idx + 3) % communitiesData.length].slug];
    for (const slug of slugs) {
      await prisma.communityMember.create({
        data: { userId: u.id, communityId: commMap.get(slug)! },
      });
    }
  }

  console.log("📅 Seeding events...");
  const hackathon = await prisma.event.create({
    data: {
      title: "AI Hackathon 2026",
      description: "Annual 36-hour hackathon focused on Generative AI, accessibility tools, and ambient computing agents. Cash pool & incubation access.",
      startsAt: new Date(Date.now() + 4 * 86400_000), // 4 days from now
      location: "PESU RR Campus, GJB Auditorium",
      hostCommunityId: commMap.get("ai"),
      isHackathon: true,
      tags: JSON.stringify(["AI", "Hackathons", "Coding"]),
      capacity: 250,
    },
  });

  const unityWorkshop = await prisma.event.create({
    data: {
      title: "Hands-on Shader & VFX in Unity",
      description: "Learn HLSL shader graph and particle systems for indie games from senior game developers.",
      startsAt: new Date(Date.now() + 1 * 86400_000),
      location: "EC Campus, Lab 304",
      hostCommunityId: commMap.get("gamedev"),
      tags: JSON.stringify(["Game Development", "Digital Art"]),
      capacity: 60,
    },
  });

  const animeScreening = await prisma.event.create({
    data: {
      title: "Suzume & Makoto Shinkai Film Night",
      description: "Screening + open discussion on background art and soundtrack composition.",
      startsAt: new Date(Date.now() + 2 * 86400_000),
      location: "RR Campus, Open Amphitheatre",
      hostCommunityId: commMap.get("anime"),
      tags: JSON.stringify(["Anime", "Japanese Culture"]),
      capacity: 150,
    },
  });

  const gameJam = await prisma.event.create({
    data: {
      title: "PESU 48-Hour Weekend Game Jam",
      description: "Theme announced on Friday 6 PM. Form teams and build a playable game before Sunday evening.",
      startsAt: new Date(Date.now() + 7 * 86400_000),
      location: "Online + RR Campus Innovation Lab",
      hostCommunityId: commMap.get("gamedev"),
      isHackathon: true,
      tags: JSON.stringify(["Game Development", "Coding", "Digital Art"]),
      capacity: 100,
    },
  });

  // Event RSVPs
  await prisma.eventParticipant.create({ data: { userId: chandu.id, eventId: hackathon.id, status: "GOING" } });
  await prisma.eventParticipant.create({ data: { userId: aarav.id, eventId: hackathon.id, status: "GOING" } });
  await prisma.eventParticipant.create({ data: { userId: priya.id, eventId: hackathon.id, status: "INTERESTED" } });
  await prisma.eventParticipant.create({ data: { userId: chandu.id, eventId: unityWorkshop.id, status: "GOING" } });

  for (let idx = 0; idx < 25; idx++) {
    await prisma.eventParticipant.create({
      data: {
        userId: otherUsers[idx].id,
        eventId: hackathon.id,
        status: idx % 2 === 0 ? "GOING" : "INTERESTED",
      },
    });
  }

  console.log("🛠️  Seeding teams & hackathon slots...");
  // Team 1: NeuroAI (Aarav's team for the Hackathon)
  const neuroAi = await prisma.team.create({
    data: {
      name: "NeuroAI",
      project: "Mental Health AI Assistant with Realtime Emotion Detection",
      description: "Building an edge-computed ambient empathetic assistant using lightweight local LLMs and audio sentiment.",
      leaderId: aarav.id,
      eventId: hackathon.id,
      tags: JSON.stringify(["AI", "Hackathons"]),
      deadline: new Date(Date.now() + 4 * 86400_000),
    },
  });

  const slotMl = await prisma.teamSlot.create({
    data: {
      teamId: neuroAi.id,
      role: "Machine Learning Engineer",
      skills: JSON.stringify(["Machine Learning", "Python"]),
      needed: 1,
    },
  });
  const slotBackend = await prisma.teamSlot.create({
    data: {
      teamId: neuroAi.id,
      role: "Backend Architect",
      skills: JSON.stringify(["Backend", "Node.js"]),
      needed: 1,
    },
  });
  const slotUi = await prisma.teamSlot.create({
    data: {
      teamId: neuroAi.id,
      role: "UI/UX & Product Designer",
      skills: JSON.stringify(["UI/UX", "Figma", "React"]),
      needed: 1,
    },
  });

  // Aarav fills the ML slot
  await prisma.teamMember.create({
    data: { teamId: neuroAi.id, userId: aarav.id, slotId: slotMl.id },
  });

  // Team 2: CyberCampus (led by Rohan)
  const cyberTeam = await prisma.team.create({
    data: {
      name: "CyberCampus",
      project: "Campus Mesh Network for Disaster Emergency Communication",
      description: "Ad-hoc Wi-Fi direct and LoRa peer-to-peer network for campus safety during connectivity outages.",
      leaderId: otherUsers[0].id,
      eventId: hackathon.id,
      tags: JSON.stringify(["AI", "Coding"]),
    },
  });
  const cyberSlotFe = await prisma.teamSlot.create({
    data: {
      teamId: cyberTeam.id,
      role: "Frontend Developer",
      skills: JSON.stringify(["React", "Flutter"]),
      needed: 1,
    },
  });
  await prisma.teamMember.create({
    data: { teamId: cyberTeam.id, userId: otherUsers[0].id },
  });

  // Team 3: RetroPixel (Game project)
  const pixelTeam = await prisma.team.create({
    data: {
      name: "PixelOdyssey",
      project: "Roguelite Dungeon Crawler with Procedural Level Generation",
      description: "2D isometric pixel art roguelite exploring folklore myths with custom lighting engine in Unity.",
      leaderId: otherUsers[2].id,
      tags: JSON.stringify(["Game Development", "Digital Art"]),
    },
  });
  const pixelArtistSlot = await prisma.teamSlot.create({
    data: {
      teamId: pixelTeam.id,
      role: "Pixel Artist / 3D Modeler",
      skills: JSON.stringify(["Blender", "Illustration"]),
      needed: 2,
    },
  });
  await prisma.teamMember.create({
    data: { teamId: pixelTeam.id, userId: otherUsers[2].id },
  });

  console.log("📝 Seeding intent posts, questions & event discussions...");
  // Hackathon discussion post
  const eventDisc = await prisma.post.create({
    data: {
      eventId: hackathon.id,
      authorId: aarav.id,
      type: "DISCUSSION",
      title: "Looking for UI/UX & Backend wizards for team NeuroAI!",
      body: "We have ML architecture set up on ONNX. Looking for 1 UI/UX designer with Figma skills and 1 backend person to glue the fastAPI server with WebSockets. Let's win this!",
      tags: JSON.stringify(["AI", "Hackathons"]),
    },
  });

  await prisma.comment.create({
    data: {
      postId: eventDisc.id,
      authorId: priya.id,
      body: "Hey Aarav! I've built accessible design systems for hackathons before. Check out my profile and shoot an invite if slots are open!",
      upvotes: 4,
    },
  });

  // Intent Post 1: Study partner
  await prisma.post.create({
    data: {
      communityId: commMap.get("ai"),
      authorId: chandu.id,
      type: "LOOKING_FOR",
      intent: "STUDY",
      title: "Need a study partner for Operating Systems Unit 3 & 4 (Memory & FS)",
      body: "Looking to grind out page replacement algorithms, TLB math, and file system inodes before ISA tests next Tuesday. Let's solve previous year questions together in the library.",
      tags: JSON.stringify(["Coding"]),
    },
  });

  // Anonymous Academic Question
  const anonPost = await prisma.post.create({
    data: {
      communityId: commMap.get("cp"),
      authorId: otherUsers[5].id,
      type: "QUESTION",
      title: "How does priority scheduling prevent starvation in real RTOS kernels?",
      body: "In textbook OS, priority scheduling leads to indefinite blocking. Do real kernels use aging or multi-level feedback queues with dynamic priority boosting? Would appreciate an intuitive explanation.",
      tags: JSON.stringify(["Coding"]),
      anonymous: true,
    },
  });

  await prisma.comment.create({
    data: {
      postId: anonPost.id,
      authorId: chandu.id,
      body: "Most modern kernels like Linux CFS use virtual runtime (vruntime) instead of strict static priorities! In classic UNIX, the process priority is boosted inversely proportional to the CPU time it has recently consumed (Aging). If you sleep on I/O, your priority rises quickly.",
      upvotes: 7,
    },
  });

  // Spammer post (to be reported in demo)
  const spamPost = await prisma.post.create({
    data: {
      communityId: commMap.get("gaming"),
      authorId: spammer.id,
      type: "DISCUSSION",
      title: "FREE VALORANT POINTS & BGMI HACKS - JOIN TELEGRAM NOW!!!",
      body: "Earn 5000 VP daily without spending money. Click link here: http://bit.ly/fake-pesu-hack. 100% legit no ban guaranteed.",
      tags: JSON.stringify(["Gaming"]),
    },
  });

  // Existing Report against spammer for the Admin dashboard
  await prisma.report.create({
    data: {
      reporterId: otherUsers[1].id,
      targetUserId: spammer.id,
      targetPostId: spamPost.id,
      category: "SPAM",
      details: "User is spamming sketchy phishing links across gaming and anime communities.",
      status: "OPEN",
    },
  });

  await prisma.report.create({
    data: {
      reporterId: otherUsers[4].id,
      targetUserId: spammer.id,
      category: "HARASSMENT",
      details: "Sent mass unprompted messages asking for phone numbers and promoting scam crypto Telegram channels.",
      status: "OPEN",
    },
  });

  console.log("📚 Seeding academic & non-academic resources...");
  const resourcesData = [
    // CSE Sem 3 - OS
    {
      title: "CPU Scheduling & Starvation Prevention Cheat Sheet",
      kind: "CHEATSHEET",
      desc: "Detailed summary of FCFS, SJF, SRTF, Round Robin, and Priority Scheduling with aging formulas.",
      dept: "CSE",
      sem: 3,
      subject: "Operating Systems",
      unit: "Unit 2: CPU Scheduling",
      stars: 5,
    },
    {
      title: "Process Synchronization: Semaphores, Monitors & Deadlocks",
      kind: "NOTES",
      desc: "Classic synchronization problems: Dining Philosophers, Reader-Writer, Producer-Consumer with C code.",
      dept: "CSE",
      sem: 3,
      subject: "Operating Systems",
      unit: "Unit 3: Synchronization",
      stars: 5,
    },
    {
      title: "Virtual Memory & Page Replacement Algorithms (LRU, FIFO, Optimal)",
      kind: "SLIDES",
      desc: "Step-by-step visual examples calculating page fault frequency and Belady's Anomaly.",
      dept: "CSE",
      sem: 3,
      subject: "Operating Systems",
      unit: "Unit 4: Memory Management",
      stars: 4,
    },
    {
      title: "File System Implementation & Inode Structure Diagrams",
      kind: "NOTES",
      desc: "Unix Inode layout, direct/indirect blocks, directory indexing and ext4 journaling explained simply.",
      dept: "CSE",
      sem: 3,
      subject: "Operating Systems",
      unit: "Unit 5: File Systems",
      stars: 5,
    },
    {
      title: "Operating Systems End-Sem 2024 Question Paper with Model Solutions",
      kind: "PYQ",
      desc: "Verified solutions compiled by top rankers for December 2024 ESA exam.",
      dept: "CSE",
      sem: 3,
      subject: "Operating Systems",
      unit: "General",
      stars: 5,
    },
    // CSE Sem 3 - DSA
    {
      title: "Graph Algorithms Master Reference (Dijkstra, Bellman-Ford, Tarjan)",
      kind: "CHEATSHEET",
      desc: "C++ implementation templates, time complexities, and common edge cases for technical interviews.",
      dept: "CSE",
      sem: 3,
      subject: "Data Structures",
      unit: "Unit 4: Graphs",
      stars: 5,
    },
    // Non-academic: Game Dev & Japanese
    {
      title: "Blender 3D Shortcuts & Hard Surface Modeling Guide",
      kind: "PDF",
      desc: "Essential hotkeys and topology workflows for beginner to intermediate 3D game asset artists.",
      communityId: commMap.get("gamedev"),
      stars: 5,
    },
    {
      title: "JLPT N5 Complete Kanji & Vocabulary Anki Deck Notes",
      kind: "NOTES",
      desc: "Essential 800 vocab words and 100 kanji with stroke order and example sentences.",
      communityId: commMap.get("japanese"),
      stars: 5,
    },
  ];

  for (const r of resourcesData) {
    const res = await prisma.resource.create({
      data: {
        title: r.title,
        kind: r.kind,
        description: r.desc,
        department: r.dept,
        semester: r.sem,
        subject: r.subject,
        unit: r.unit,
        communityId: r.communityId,
        url: "https://pesu.pes.edu",
        uploaderId: chandu.id,
      },
    });

    await prisma.resourceRating.create({
      data: {
        resourceId: res.id,
        userId: aarav.id,
        stars: r.stars,
      },
    });
    await prisma.resourceRating.create({
      data: {
        resourceId: res.id,
        userId: priya.id,
        stars: 5,
      },
    });
  }

  console.log("✅ Seed completed successfully!");
  console.log("Demo logins (password for all: demo1234):");
  console.log(" - Window L: chandu@pesu.pes.edu (Chandan N., CSE Sem 4)");
  console.log(" - Window R: aarav@pesu.pes.edu (Aarav Sharma, 84% Match)");
  console.log(" - Teammate: priya@pesu.pes.edu (Priya Rao, UI/UX Complement)");
  console.log(" - Admin:    admin@pesu.pes.edu (Moderator)");
  console.log(" - Spammer:  spammer@pesu.pes.edu (2 Pending Reports)");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
