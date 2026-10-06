import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { hashSrn } from "../src/lib.js";
import { INTERESTS, SKILLS } from "../src/taxonomy.js";

const prisma = new PrismaClient();

const PASSWORD_HASH = bcrypt.hashSync("demo1234", 10);

async function main() {
  console.log("Cleaning database...");
  await prisma.clubHighlight.deleteMany();
  await prisma.clubFollower.deleteMany();
  await prisma.interview.deleteMany();
  await prisma.application.deleteMany();
  await prisma.driveDomain.deleteMany();
  await prisma.recruitmentDrive.deleteMany();
  await prisma.domainWork.deleteMany();
  await prisma.clubDomain.deleteMany();
  await prisma.clubMember.deleteMany();
  await prisma.club.deleteMany();
  await prisma.showcaseItem.deleteMany();
  await prisma.joinRequest.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.attachment.deleteMany();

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

  console.log("Seeding taxonomy tags...");
  const tagMap = new Map<string, string>(); // name -> id

  for (const item of INTERESTS) {
    const t = await prisma.tag.create({
      data: { name: item.name, kind: "INTEREST", emoji: "" },
    });
    tagMap.set(item.name, t.id);
  }

  for (const name of SKILLS) {
    if (tagMap.has(name)) continue;
    const t = await prisma.tag.create({
      data: { name, kind: "SKILL", emoji: "" },
    });
    tagMap.set(name, t.id);
  }

  console.log("Seeding key personas...");

  // 1. Chandu (Logged in user for Demo Window Left)
  const chandu = await prisma.user.create({
    data: {
      name: "Chandan N.",
      username: "chandu_n",
      namePrivacy: "REAL_NAME",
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

  // Chandu's interests with levels & masking
  const chanduInterests = [
    { name: "AI", level: 3, audience: "EVERYONE", years: [] },
    { name: "Game Development", level: 3, audience: "EVERYONE", years: [] },
    { name: "Anime", level: 2, audience: "EVERYONE", years: [] },
    { name: "Coding", level: 2, audience: "EVERYONE", years: [] },
    { name: "Hackathons", level: 3, audience: "EVERYONE", years: [] },
    // Masked interest: only visible to 3rd & 4th years
    { name: "Japanese Culture", level: 2, audience: "SPECIFIC_YEARS", years: ["3", "4"] },
  ];
  const chanduSkills = [
    { name: "Python", level: 3, audience: "EVERYONE", years: [] },
    { name: "Blender", level: 2, audience: "EVERYONE", years: [] },
    { name: "Machine Learning", level: 3, audience: "EVERYONE", years: [] },
    { name: "C++", level: 2, audience: "EVERYONE", years: [] },
  ];
  for (const i of chanduInterests) {
    if (tagMap.has(i.name)) {
      await prisma.userInterest.create({
        data: {
          userId: chandu.id,
          tagId: tagMap.get(i.name)!,
          level: i.level,
          audience: i.audience,
          audienceYears: JSON.stringify(i.years),
        },
      });
    }
  }
  for (const s of chanduSkills) {
    if (tagMap.has(s.name)) {
      await prisma.userSkill.create({
        data: {
          userId: chandu.id,
          tagId: tagMap.get(s.name)!,
          level: s.level,
          audience: s.audience,
          audienceYears: JSON.stringify(s.years),
        },
      });
    }
  }

  // 2. Aarav Sharma (High interest match ~84%, Window Right Persona)
  const aarav = await prisma.user.create({
    data: {
      name: "Aarav Sharma",
      username: "aarav_sh",
      namePrivacy: "REAL_NAME",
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
    await prisma.userInterest.create({ data: { userId: aarav.id, tagId: tagMap.get(i)!, level: 2 } });
  }
  for (const s of aaravSkills) {
    await prisma.userSkill.create({ data: { userId: aarav.id, tagId: tagMap.get(s.name)!, level: s.level } });
  }

  // 3. Priya Rao (Complementary match: UI/UX, React, Figma for Hackathon team)
  const priya = await prisma.user.create({
    data: {
      name: "Priya Rao",
      username: "priya_design",
      namePrivacy: "USERNAME",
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
        linkedin: "https://linkedin.com/in/priyarao-design",
        portfolio: "https://priyadesigns.framer.website",
      }),
    },
  });

  const priyaInterests = ["Design", "Digital Art", "AI", "Hackathons", "Entrepreneurship"];
  const priyaSkills = [
    { name: "UI/UX", level: 3 },
    { name: "Figma", level: 3 },
    { name: "React", level: 2 },
    { name: "Illustration", level: 2 },
  ];
  for (const i of priyaInterests) {
    await prisma.userInterest.create({ data: { userId: priya.id, tagId: tagMap.get(i)!, level: 3 } });
  }
  for (const s of priyaSkills) {
    await prisma.userSkill.create({ data: { userId: priya.id, tagId: tagMap.get(s.name)!, level: s.level } });
  }

  // 4. Admin / Moderator
  const adminUser = await prisma.user.create({
    data: {
      name: "Campus Moderator",
      username: "pesu_admin",
      namePrivacy: "REAL_NAME",
      email: "admin@pesu.pes.edu",
      srnHash: hashSrn("PES1FAC202401"),
      passwordHash: PASSWORD_HASH,
      department: "CSE",
      semester: 8,
      campus: "RR",
      role: "ADMIN",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      avatarColor: "#f59e0b",
      bio: "Official PES University Community Support & Moderation Desk.",
      lookingFor: JSON.stringify([]),
    },
  });

  // 5. Spammer / Rule breaker persona
  const spammer = await prisma.user.create({
    data: {
      name: "Rohan V.",
      username: "rohan_v",
      namePrivacy: "REAL_NAME",
      email: "spammer@pesu.pes.edu",
      srnHash: hashSrn("PES1UG23ME105"),
      passwordHash: PASSWORD_HASH,
      department: "MECH",
      semester: 4,
      campus: "RR",
      role: "STUDENT",
      verified: true,
      onboarded: true,
      status: "ACTIVE",
      avatarColor: "#ef4444",
      bio: "Looking for quick project solutions.",
      lookingFor: JSON.stringify(["PROJECT"]),
    },
  });

  // 6. Additional diverse students for campus directory (with usernames and username privacy)
  const extraStudentProfiles = [
    { name: "Divya N.", username: "cyber_sam", namePrivacy: "USERNAME", dept: "CSE", sem: 2, campus: "RR", interests: ["AI", "Coding", "Cybersecurity"], skills: ["Python", "Java", "Cybersecurity"], color: "#10b981", bio: "First year discovering competitive programming, CTF defense, and deep learning." },
    { name: "Kiran Kumar", username: "drone_craft", namePrivacy: "USERNAME", dept: "ECE", sem: 6, campus: "EC", interests: ["Robotics", "Coding", "Cars"], skills: ["C++", "Python", "IoT"], color: "#8b5cf6", bio: "Embedded systems & autonomous drone navigation." },
    { name: "Ananya Hegde", username: "algo_queen", namePrivacy: "USERNAME", dept: "AIML", sem: 4, campus: "RR", interests: ["AI", "Books", "Digital Art"], skills: ["Machine Learning", "Data Science", "Python"], color: "#06b6d4", bio: "NLP researcher interested in Indic language models and transformers." },
    { name: "Varun Reddy", username: "varun_cf", namePrivacy: "USERNAME", dept: "CSE", sem: 6, campus: "RR", interests: ["Competitive Programming", "Gaming"], skills: ["C++", "JavaScript"], color: "#3b82f6", bio: "Candidate Master on Codeforces. Happy to mentor juniors." },
    { name: "Sneha Nair", username: "biz_sneha", namePrivacy: "USERNAME", dept: "BBA", sem: 4, campus: "RR", interests: ["Entrepreneurship", "Travel", "Music"], skills: ["Marketing", "Public Speaking"], color: "#f97316", bio: "Founder in residence at CIE. Building student commerce ideas." },
    { name: "Tanmay Deshmukh", username: "tanmay_dev", namePrivacy: "USERNAME", dept: "CSE", sem: 4, campus: "RR", interests: ["Gaming", "Anime", "Game Development"], skills: ["Unity", "Blender"], color: "#6366f1", bio: "Level designer & shader tinkerer. Anime convention regular." },
    { name: "Meera Kulkarni", username: "shutter_meera", namePrivacy: "USERNAME", dept: "ECE", sem: 6, campus: "EC", interests: ["Photography", "Travel", "Digital Art"], skills: ["Video Editing", "Illustration"], color: "#14b8a6", bio: "Campus event photographer. Shoots on Sony A7III." },
    { name: "Nikhil Joshi", username: "hack_nikhil", namePrivacy: "USERNAME", dept: "CSE", sem: 4, campus: "RR", interests: ["Coding", "Hackathons", "AI"], skills: ["React", "Backend", "Node.js", "TypeScript"], color: "#ec4899", bio: "Full stack TypeScript hacker. 3x hackathon finalist." },
    { name: "Rithvik Gowda", username: "apex_rithvik", namePrivacy: "USERNAME", dept: "MECH", sem: 4, campus: "RR", interests: ["Cars", "Robotics", "Automotive"], skills: ["Blender", "Research"], color: "#eab308", bio: "Formula Student chassis team member." },
    { name: "Shreya Shenoy", username: "pixel_shreya", namePrivacy: "USERNAME", dept: "AIML", sem: 4, campus: "RR", interests: ["AI", "Coding", "Design Systems"], skills: ["Python", "UI/UX", "Figma"], color: "#a855f7", bio: "Bridging the gap between ML models and elegant UI interactions." },
    { name: "Aditya Bhat", username: "synth_aditya", namePrivacy: "USERNAME", dept: "CSE", sem: 4, campus: "RR", interests: ["Music", "Gaming", "Coding"], skills: ["Music Production", "Python"], color: "#0ea5e9", bio: "Produces lo-fi study beats and writes audio DSP scripts." },
    { name: "Pallavi S.", username: "manga_pallavi", namePrivacy: "USERNAME", dept: "ECE", sem: 2, campus: "EC", interests: ["Digital Art", "Anime", "Design"], skills: ["Illustration", "Figma"], color: "#f43f5e", bio: "Digital artist making webcomics and character concepts." },
    { name: "Harshavardhan", username: "k8s_harsha", namePrivacy: "USERNAME", dept: "CSE", sem: 6, campus: "RR", interests: ["Cloud/DevOps", "Coding", "Open Source"], skills: ["Cloud/DevOps", "Backend", "Node.js", "Docker"], color: "#22c55e", bio: "Docker, Kubernetes, and reliable infra." },
    { name: "Sanjana M.", username: "nihongo_sanj", namePrivacy: "USERNAME", dept: "CSE", sem: 4, campus: "RR", interests: ["Japanese Culture", "Anime", "Travel"], skills: ["Japanese (JLPT)", "Writing"], color: "#fb7185", bio: "JLPT N3 passed. Looking for Japanese conversational practice buddies." },
    { name: "Gautam Prasad", username: "court_gautam", namePrivacy: "USERNAME", dept: "MECH", sem: 6, campus: "RR", interests: ["Fitness", "Sports", "Cars"], skills: ["Public Speaking", "Research"], color: "#64748b", bio: "PES University Badminton team captain." },
    { name: "Pooja Hegde", username: "vision_pooja", namePrivacy: "USERNAME", dept: "AIML", sem: 4, campus: "RR", interests: ["AI", "Hackathons", "Coding"], skills: ["Machine Learning", "Python", "Deep Learning"], color: "#8b5cf6", bio: "Computer vision and real-time object tracking." },
    { name: "Vikram Seth", username: "neuro_dev", namePrivacy: "USERNAME", dept: "AIML", sem: 6, campus: "RR", interests: ["AI", "Coding", "Open Source"], skills: ["Python", "Machine Learning", "Deep Learning"], color: "#38bdf8", bio: "Fine-tuning local SLMs and exploring agentic memory architectures." },
    { name: "Aakash Rao", username: "circuit_bench", namePrivacy: "USERNAME", dept: "ECE", sem: 4, campus: "EC", interests: ["Robotics", "Coding", "Automotive"], skills: ["C++", "IoT", "Research"], color: "#f59e0b", bio: "FPGA synthesis, RISC-V softcores, and custom PCB routing." },
    { name: "Kavya Murthy", username: "blender_bender", namePrivacy: "USERNAME", dept: "DESIGN", sem: 4, campus: "RR", interests: ["Digital Art", "Design Systems", "Animation"], skills: ["Blender", "Figma", "Illustration"], color: "#ec4899", bio: "3D character modeler, rigging specialist, and visual storyteller." },
    { name: "Rohan Patel", username: "rust_ace", namePrivacy: "USERNAME", dept: "CSE", sem: 6, campus: "RR", interests: ["Open Source", "Coding", "Competitive Programming"], skills: ["Rust", "C++", "Backend"], color: "#e11d48", bio: "Writing high-performance distributed systems and CLI tools in Rust." },
    { name: "Deepak Tiwari", username: "cloud_strider", namePrivacy: "USERNAME", dept: "CSE", sem: 6, campus: "RR", interests: ["Cloud/DevOps", "Open Source", "Coding"], skills: ["Cloud/DevOps", "Docker", "Go"], color: "#10b981", bio: "Terraform automation, Prometheus observability, and k8s operators." },
    { name: "Anika Bose", username: "crispr_coder", namePrivacy: "USERNAME", dept: "BIOTECH", sem: 4, campus: "RR", interests: ["Biotech", "AI", "Coding"], skills: ["Python", "Bioinformatics", "Data Science"], color: "#06b6d4", bio: "Computational genomics researcher predicting CRISPR guide RNA efficacy." },
    { name: "Ishan Kapoor", username: "prompt_sage", namePrivacy: "USERNAME", dept: "AIML", sem: 2, campus: "RR", interests: ["AI", "Coding", "Writing"], skills: ["Python", "Machine Learning"], color: "#8b5cf6", bio: "Exploring prompt chaining, agent evaluation, and RAG pipelines." },
    { name: "Siddharth Verma", username: "quantum_leap", namePrivacy: "USERNAME", dept: "CSE", sem: 4, campus: "EC", interests: ["Coding", "AI", "Research"], skills: ["Python", "C++", "Research"], color: "#6366f1", bio: "Quantum algorithm simulator enthusiast experimenting with Qiskit." },
    { name: "Tara Ghosh", username: "glitch_byte", namePrivacy: "USERNAME", dept: "CSE", sem: 2, campus: "RR", interests: ["Digital Art", "Coding", "Music"], skills: ["JavaScript", "UI/UX", "Illustration"], color: "#d946ef", bio: "Creative technologist crafting generative audio-visual shaders." },
    { name: "Manish Kulkarni", username: "rev_racer", namePrivacy: "USERNAME", dept: "MECH", sem: 6, campus: "RR", interests: ["Automotive", "Cars", "Sports"], skills: ["Research", "Blender"], color: "#ea580c", bio: "Team Haya Aerodynamics lead. CFD simulations on open-wheel racecars." },
    { name: "Naveen Sundaram", username: "sound_sculptor", namePrivacy: "USERNAME", dept: "ECE", sem: 4, campus: "EC", interests: ["Music", "Coding", "Digital Art"], skills: ["Music Production", "Python", "C++"], color: "#0284c7", bio: "Synthesizer builder, modular synth patcher, and audio plugin developer." },
    { name: "Snehal Das", username: "ui_craft", namePrivacy: "USERNAME", dept: "DESIGN", sem: 4, campus: "RR", interests: ["Design Systems", "Design", "Digital Art"], skills: ["Figma", "UI/UX", "React"], color: "#a855f7", bio: "Crafting micro-interactions, typography pairings, and polished web design." },
    { name: "Ayush Banerjee", username: "sec_warden", namePrivacy: "USERNAME", dept: "CSE", sem: 4, campus: "RR", interests: ["Cybersecurity", "Coding", "Open Source"], skills: ["Cybersecurity", "Python", "Backend"], color: "#475569", bio: "Active CTF participant. Web penetration testing and vulnerability research." },
    { name: "Tejas Goyal", username: "math_mind", namePrivacy: "USERNAME", dept: "CSE", sem: 2, campus: "RR", interests: ["Competitive Programming", "Coding", "Books"], skills: ["C++", "Python"], color: "#059669", bio: "Number theory & discrete math buff. Solves Project Euler problems." },
    { name: "Pranav Kumar", username: "robot_pulse", namePrivacy: "USERNAME", dept: "EEE", sem: 6, campus: "EC", interests: ["Robotics", "Automotive", "Coding"], skills: ["C++", "IoT", "Python"], color: "#2563eb", bio: "ROS2 developer building autonomous SLAM mapping rovers." },
    { name: "Nandini Roy", username: "cad_wizard", namePrivacy: "USERNAME", dept: "MECH", sem: 4, campus: "RR", interests: ["Design", "Automotive", "Robotics"], skills: ["Blender", "Research"], color: "#ca8a04", bio: "Generative structural design and 3D rapid prototyping in campus makerspace." },
    { name: "Aditi Mathur", username: "data_drake", namePrivacy: "USERNAME", dept: "AIML", sem: 4, campus: "RR", interests: ["AI", "Open Source", "Coding"], skills: ["Data Science", "Python", "PostgreSQL"], color: "#0891b2", bio: "Data engineering pipelines, duckdb queries, and analytics dashboards." },
    { name: "Dev Vardhan", username: "polyglot_coder", namePrivacy: "USERNAME", dept: "CSE", sem: 2, campus: "RR", interests: ["Open Source", "Coding", "Hackathons"], skills: ["Rust", "Go", "TypeScript"], color: "#7c3aed", bio: "Polyglot programmer enthusiastic about compiler design and type theory." },
    { name: "Sanjay Pillai", username: "green_grid", namePrivacy: "USERNAME", dept: "EEE", sem: 4, campus: "RR", interests: ["Automotive", "Robotics", "Fitness"], skills: ["IoT", "Research"], color: "#16a34a", bio: "Clean tech enthusiast analyzing EV battery management systems." },
    { name: "Keerthi Raman", username: "bio_synth", namePrivacy: "USERNAME", dept: "BIOTECH", sem: 6, campus: "RR", interests: ["Biotech", "Research", "AI"], skills: ["Bioinformatics", "Python", "Research"], color: "#0d9488", bio: "Analyzing protein folding predictions using AlphaFold on PES HPC cluster." },
  ];

  const otherUsers: any[] = [];
  for (let idx = 0; idx < extraStudentProfiles.length; idx++) {
    const p = extraStudentProfiles[idx];
    const u = await prisma.user.create({
      data: {
        name: p.name,
        username: p.username,
        namePrivacy: p.namePrivacy,
        email: `student${idx + 1}@pesu.pes.edu`,
        srnHash: hashSrn(`PES1UG23CS${200 + idx}`),
        passwordHash: PASSWORD_HASH,
        department: p.dept,
        semester: p.sem,
        campus: p.campus,
        role: "STUDENT",
        verified: true,
        onboarded: true,
        status: "ACTIVE",
        avatarColor: p.color,
        bio: p.bio,
        lookingFor: JSON.stringify(["FRIENDS", "PROJECT", "STUDY"]),
      },
    });
    for (const iname of p.interests) {
      if (tagMap.has(iname)) {
        await prisma.userInterest.create({ data: { userId: u.id, tagId: tagMap.get(iname)!, level: 2 } });
      }
    }
    for (const sname of p.skills) {
      if (tagMap.has(sname)) {
        await prisma.userSkill.create({ data: { userId: u.id, tagId: tagMap.get(sname)!, level: 2 } });
      }
    }
    otherUsers.push(u);
  }

  console.log("Seeding showcase portfolio items...");

  // Chandu's portfolio showcase
  const chanduShowcase1 = await prisma.showcaseItem.create({
    data: {
      userId: chandu.id,
      title: "Mech-09: Hard Surface 3D Rig & Animation",
      category: "ANIMATION",
      description: "Subdivision-surface mechanical robot rigged with Inverse Kinematics and procedural metallic textures in Blender Eevee.",
      role: "Lead 3D Artist",
      skills: JSON.stringify(["Blender", "3D Animation", "Character Design"]),
      mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80",
      mediaType: "image",
      externalUrl: "https://artstation.com",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  const chanduShowcase2 = await prisma.showcaseItem.create({
    data: {
      userId: chandu.id,
      title: "Voxel Terrain Procedural Generator",
      category: "CODE",
      description: "Fast multi-threaded Marching Cubes implementation with Perlin noise biomes and dynamic chunk streaming written in modern C++ and OpenGL.",
      role: "Graphics Programmer",
      skills: JSON.stringify(["C++", "OpenGL", "Algorithms", "Game Engines"]),
      mediaUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
      mediaType: "image",
      externalUrl: "https://github.com/chandann/procedural-terrain",
      visibility: "EVERYONE",
      order: 2,
    },
  });

  const chanduShowcase3 = await prisma.showcaseItem.create({
    data: {
      userId: chandu.id,
      title: "Hackathon Pitch Video & Motion Graphics",
      category: "VIDEO",
      description: "2-minute cinematic product demo with kinetic typography, sound design, and live product capture.",
      role: "Editor & Motion Designer",
      skills: JSON.stringify(["Video Editing", "Motion Graphics", "Sound Design"]),
      mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-software-developer-working-on-code-screen-close-up-41551-large.mp4",
      mediaType: "video",
      externalUrl: "https://youtube.com",
      visibility: "EVERYONE",
      order: 3,
    },
  });

  // Priya's showcase
  await prisma.showcaseItem.create({
    data: {
      userId: priya.id,
      title: "PESUnify Design System & Token Architecture",
      category: "DESIGN",
      description: "Comprehensive tokenized Figma design system featuring 140+ components, dark/light contrast compliance, and interactive prototypes.",
      role: "Lead UI/UX Designer",
      skills: JSON.stringify(["Figma", "UI/UX", "Design Systems"]),
      mediaUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&q=80",
      mediaType: "image",
      externalUrl: "https://figma.com",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  // Aarav's showcase
  await prisma.showcaseItem.create({
    data: {
      userId: aarav.id,
      title: "Project Chimera: Unity 3D Roguelike",
      category: "CODE",
      description: "Action RPG with custom behavior tree AI, state-machine animations, and dynamic dungeon layout generator in Unity 2023.",
      role: "Lead Gameplay Engineer",
      skills: JSON.stringify(["Unity", "C++", "Game Design"]),
      mediaUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  // Additional student showcases
  await prisma.showcaseItem.create({
    data: {
      userId: otherUsers[5].id, // Tanmay Deshmukh / tanmay_dev
      title: "Neon Abyss: 3D Cyberpunk Roguelike Prototype",
      category: "CODE",
      description: "Fast-paced dungeon crawler featuring custom volumetric lighting and stylized cel shaders in Unity URP.",
      role: "Lead Level & Shader Designer",
      skills: JSON.stringify(["Unity", "Blender", "C++"]),
      mediaUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  await prisma.showcaseItem.create({
    data: {
      userId: otherUsers[19].id, // Rohan Patel / rust_ace
      title: "OxideDB: Embedded Key-Value Engine in Rust",
      category: "CODE",
      description: "LSM-tree based key-value store with write-ahead logging, Bloom filters, and zero-allocation iterator pipelines.",
      role: "Systems Programmer",
      skills: JSON.stringify(["Rust", "C++", "Algorithms"]),
      mediaUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  await prisma.showcaseItem.create({
    data: {
      userId: otherUsers[15].id, // Pooja Hegde / vision_pooja
      title: "Realtime Drone Obstacle Avoidance via YOLOv8",
      category: "CODE",
      description: "Edge-computed object detection pipeline running on Jetson Orin Nano with 45ms latency for campus drone navigation.",
      role: "Computer Vision Engineer",
      skills: JSON.stringify(["Machine Learning", "Python", "Deep Learning"]),
      mediaUrl: "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  await prisma.showcaseItem.create({
    data: {
      userId: otherUsers[18].id, // Kavya Murthy / blender_bender
      title: "Sci-Fi Mech Rigging & Procedural Hard-Surface Kit",
      category: "ANIMATION",
      description: "Fully articulated mechanical biped with procedural scratch shaders and IK hydraulic piston constraints.",
      role: "3D Rigging Artist",
      skills: JSON.stringify(["Blender", "Digital Art"]),
      mediaUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  await prisma.showcaseItem.create({
    data: {
      userId: otherUsers[10].id, // Aditya Bhat / synth_aditya
      title: "Midnight Study Beats: 8-Track Mini EP",
      category: "MUSIC",
      description: "Lo-fi instrumental beats composed with analog synthesizers, tape warble emulators, and custom audio filters.",
      role: "Music Producer & Sound Designer",
      skills: JSON.stringify(["Music Production", "Audio DSP"]),
      mediaUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  await prisma.showcaseItem.create({
    data: {
      userId: otherUsers[30].id, // Pranav Kumar / robot_pulse
      title: "Autonomous SLAM Maze-Navigating Rover using ROS2",
      category: "CODE",
      description: "Differential drive robot with RPLIDAR A1 2D laser scanner and Cartographer SLAM algorithm mapping campus indoor corridors.",
      role: "Robotics Firmware Engineer",
      skills: JSON.stringify(["C++", "IoT", "Robotics"]),
      mediaUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80",
      mediaType: "image",
      visibility: "EVERYONE",
      order: 1,
    },
  });

  console.log("Seeding official campus clubs & domains...");

  // 1. Developer Student Club
  const dsc = await prisma.club.create({
    data: {
      name: "Developer Student Club",
      slug: "dsc-pesu",
      tagline: "Building scalable technology solutions for campus and community",
      description: "Developer Student Club PESU is the premier engineering hub focused on modern full-stack development, distributed cloud systems, and applied artificial intelligence.",
      logoUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80",
      accentColor: "#2563eb",
      category: "TECH",
      campus: "RR",
      verified: true,
      recruiting: true,
      instagram: "https://instagram.com/dsc_pesu",
      website: "https://dsc.pesu.edu",
    },
  });

  // 2. Photography Club
  const shutterClub = await prisma.club.create({
    data: {
      name: "Shutterbug Photography Club",
      slug: "shutterbug-pesu",
      tagline: "Freezing campus memories through the lens",
      description: "Official visual media society capturing major university fests, cultural nights, athletic meets, and hosting street photo walks.",
      logoUrl: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=1200&q=80",
      accentColor: "#e11d48",
      category: "CULTURAL",
      campus: "RR",
      verified: true,
      recruiting: true,
      instagram: "https://instagram.com/shutterbug_pesu",
    },
  });

  // 3. ACM Student Chapter
  const acm = await prisma.club.create({
    data: {
      name: "ACM Student Chapter",
      slug: "acm-pesu",
      tagline: "Computing machinery, competitive algorithms, and systems research",
      description: "Advancing computing as a science and profession through algorithm bootcamps, ICPC regional mentoring, and research reading groups.",
      logoUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&q=80",
      accentColor: "#0284c7",
      category: "TECH",
      campus: "RR",
      verified: true,
      recruiting: false,
    },
  });

  // 4. IEEE Student Branch
  const ieee = await prisma.club.create({
    data: {
      name: "IEEE Student Branch",
      slug: "ieee-pesu",
      tagline: "Fostering technological innovation and humanitarian robotics",
      description: "PES University branch of the world's largest technical professional organization for electrical, electronics, and computational sciences.",
      logoUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
      accentColor: "#0d9488",
      category: "TECH",
      campus: "EC",
      verified: true,
      recruiting: false,
    },
  });

  // 5. Fine Arts Club (Kalakriti)
  const kalakriti = await prisma.club.create({
    data: {
      name: "Kalakriti Fine Arts Club",
      slug: "kalakriti-pesu",
      tagline: "Canvas, clay, and visual creativity",
      description: "Traditional painting, digital concept art, campus murals, and handmade fest installations.",
      logoUrl: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&q=80",
      accentColor: "#d97706",
      category: "CULTURAL",
      campus: "RR",
      verified: true,
      recruiting: false,
    },
  });

  // 6. Velocity Dance Crew
  const velocity = await prisma.club.create({
    data: {
      name: "Velocity Dance Crew",
      slug: "velocity-dance",
      tagline: "Rhythm, choreography, and inter-collegiate performances",
      description: "Award-winning hip-hop, contemporary, and fusion dance troupe representing PES University across national fest stages.",
      logoUrl: "https://images.unsplash.com/photo-1547153760-18fc86324498?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=1200&q=80",
      accentColor: "#7c3aed",
      category: "CULTURAL",
      campus: "RR",
      verified: true,
      recruiting: false,
    },
  });

  // 7. Quiz Club (The Brain Trust)
  const quizClub = await prisma.club.create({
    data: {
      name: "The Brain Trust Quiz Club",
      slug: "the-brain-trust",
      tagline: "Trivia, general knowledge, and pub-quiz style campus battles",
      description: "For the curious minds who love quizzing on pop culture, science, history, sports, and business trivia.",
      logoUrl: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=80",
      accentColor: "#059669",
      category: "LITERARY",
      campus: "RR",
      verified: true,
      recruiting: false,
    },
  });

  // 8. CIE Entrepreneurship Cell
  const eCell = await prisma.club.create({
    data: {
      name: "CIE Entrepreneurship Cell",
      slug: "e-cell-pesu",
      tagline: "From hostel room ideas to venture backed startups",
      description: "Centre for Innovation and Entrepreneurship student wing providing seed funding, founder mixers, and venture mentoring.",
      logoUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&q=80",
      accentColor: "#4f46e5",
      category: "ENTREPRENEURSHIP",
      campus: "RR",
      verified: true,
      recruiting: false,
    },
  });

  // 9. Shunya Math & Computing Society
  const shunya = await prisma.club.create({
    data: {
      name: "Shunya Math & Computing Society",
      slug: "shunya-pesu",
      tagline: "Discrete algorithms, number theory, and mathematical olympiads",
      description: "Premier student organization dedicated to competitive mathematics, cryptography, computational complexity, and theoretical computer science.",
      logoUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1200&q=80",
      accentColor: "#059669",
      category: "TECH",
      campus: "RR",
      verified: true,
      recruiting: true,
      website: "https://shunya.pes.edu",
    },
  });

  // 10. Rotaract Club of PES University
  const rotaract = await prisma.club.create({
    data: {
      name: "Rotaract Club of PES University",
      slug: "rotaract-pesu",
      tagline: "Self development through community service and social leadership",
      description: "Youth wing of Rotary International dedicated to community outreach, blood drives, rural education camps, and civic initiatives across Bengaluru.",
      logoUrl: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=1200&q=80",
      accentColor: "#e11d48",
      category: "SOCIAL",
      campus: "ALL",
      verified: true,
      recruiting: true,
      instagram: "https://instagram.com/rotaract_pesu",
    },
  });

  // 11. Team Haya Racing
  const haya = await prisma.club.create({
    data: {
      name: "Team Haya Racing",
      slug: "team-haya",
      tagline: "Designing and manufacturing high-performance Formula Student racecars",
      description: "PES University official Formula Student automotive racing team competing annually at Formula Bharat and Formula Student Germany.",
      logoUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1200&q=80",
      accentColor: "#dc2626",
      category: "SPORTS",
      campus: "RR",
      verified: true,
      recruiting: true,
      website: "https://teamhaya.pes.edu",
    },
  });

  // 12. PES University Toastmasters
  const toastmasters = await prisma.club.create({
    data: {
      name: "PES University Toastmasters",
      slug: "toastmasters-pesu",
      tagline: "Where campus leaders and confident communicators are made",
      description: "Fostering extempore speaking, parliamentary debate, keynote delivery, and empathetic leadership skills in an encouraging peer environment.",
      logoUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=200&q=80",
      coverUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&q=80",
      accentColor: "#0284c7",
      category: "LITERARY",
      campus: "RR",
      verified: true,
      recruiting: false,
    },
  });

  // Domains for DSC
  const dscTech = await prisma.clubDomain.create({
    data: {
      clubId: dsc.id,
      name: "Technical",
      description: "Web development, cloud infrastructure, AI models, and student app architecture.",
      icon: "Code",
    },
  });

  const dscDesign = await prisma.clubDomain.create({
    data: {
      clubId: dsc.id,
      name: "Design",
      description: "UI/UX, visual brand identity, poster artwork, and 3D event assets.",
      icon: "Palette",
    },
  });

  const dscPr = await prisma.clubDomain.create({
    data: {
      clubId: dsc.id,
      name: "PR & Communications",
      description: "Sponsorship outreach, guest speaker liaisons, social media copy, and press releases.",
      icon: "MessageSquare",
    },
  });

  const dscEvents = await prisma.clubDomain.create({
    data: {
      clubId: dsc.id,
      name: "Events & Logistics",
      description: "Venue coordination, auditorium audio/visual setup, hospitality, and run-of-show management.",
      icon: "Calendar",
    },
  });

  const dscOps = await prisma.clubDomain.create({
    data: {
      clubId: dsc.id,
      name: "Operations",
      description: "Budgeting, procurement, attendee registration desks, and internal member workflows.",
      icon: "Layers",
    },
  });

  // Domain Work for DSC
  await prisma.domainWork.create({
    data: {
      domainId: dscDesign.id,
      title: "PESUnify Design Sprint Assets",
      description: "Component library, high-contrast accessible tokens, and promotional Instagram carousels.",
      mediaUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&q=80",
      mediaType: "image",
    },
  });
  await prisma.domainWork.create({
    data: {
      domainId: dscTech.id,
      title: "Realtime Campus Fest Attendance Scanner",
      description: "Flutter mobile application with offline QR code verification handling 3,000+ students per hour.",
      mediaUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80",
      mediaType: "image",
      externalUrl: "https://github.com",
    },
  });
  await prisma.domainWork.create({
    data: {
      domainId: dscEvents.id,
      title: "HackPESU 2025 24-Hour Arena Logistics",
      description: "Managed 450 hackathon participants, multi-floor networking infrastructure, and midnight catering.",
      mediaUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80",
      mediaType: "image",
    },
  });

  // Members for DSC
  // Aarav is President
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: aarav.id,
      role: "PRESIDENT",
      title: "Club President",
      canManage: true,
    },
  });
  // Priya is Head of Design
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: priya.id,
      role: "DOMAIN_HEAD",
      domainId: dscDesign.id,
      title: "Head of Design",
      canManage: true,
    },
  });
  // Other members with roles
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: otherUsers[0].id,
      role: "DOMAIN_HEAD",
      domainId: dscTech.id,
      title: "Head of Technical",
      canManage: true,
    },
  });
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: otherUsers[1].id,
      role: "DOMAIN_HEAD",
      domainId: dscEvents.id,
      title: "Head of Events & Logistics",
      canManage: false,
    },
  });
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: otherUsers[2].id,
      role: "DOMAIN_HEAD",
      domainId: dscPr.id,
      title: "Head of PR & Communications",
      canManage: false,
    },
  });
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: otherUsers[3].id,
      role: "CORE",
      domainId: dscTech.id,
      title: "Core Fullstack Engineer",
      canManage: false,
    },
  });
  await prisma.clubMember.create({
    data: {
      clubId: dsc.id,
      userId: otherUsers[4].id,
      role: "MEMBER",
      domainId: dscDesign.id,
      title: "Junior Visual Designer",
      canManage: false,
    },
  });

  // Shutterbug Club Domains & Members
  const shutterMedia = await prisma.clubDomain.create({
    data: {
      clubId: shutterClub.id,
      name: "Content & Media",
      description: "Live photography, color grading, festival reels, and aftermovies.",
      icon: "Camera",
    },
  });
  const shutterOps = await prisma.clubDomain.create({
    data: {
      clubId: shutterClub.id,
      name: "Operations",
      description: "Gear management, camera body checkouts, and press pass logistics.",
      icon: "Layers",
    },
  });
  await prisma.clubMember.create({
    data: {
      clubId: shutterClub.id,
      userId: otherUsers[6].id,
      role: "PRESIDENT",
      title: "President & Lead Photographer",
      canManage: true,
    },
  });

  console.log("Seeding recruitment drives & applications...");

  // 1. DSC Recruitment Drive (Auto-creates RECRUITMENT event)
  const dscRecruitmentEvent = await prisma.event.create({
    data: {
      title: "Developer Student Club: Annual Recruitment Drive 2026",
      description: "DSC is recruiting across Technical, Design, PR & Communications, and Events & Logistics domains. Open to 1st, 2nd, and 3rd year students.",
      kind: "RECRUITMENT",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 10 * 86400_000),
      location: "RR & EC Campuses + Online",
      clubId: dsc.id,
      createdById: aarav.id,
      posterUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80",
      registrationMode: "IN_APP",
      registrationUrl: "https://forms.google.com/sample-dsc-recruitment",
      tags: JSON.stringify(["Recruitment", "Tech", "Design", "Events"]),
      visibility: "CAMPUS",
    },
  });

  const dscDrive = await prisma.recruitmentDrive.create({
    data: {
      clubId: dsc.id,
      eventId: dscRecruitmentEvent.id,
      title: "Fall 2026 Core & Crew Recruitment",
      description: "Join the core team driving workshops, open-source projects, and university hackathons. Segregated by domain with interview scheduling.",
      opensAt: new Date(Date.now() - 2 * 86400_000),
      closesAt: new Date(Date.now() + 10 * 86400_000),
      eligibility: "Open to 1st, 2nd, and 3rd year students from all engineering branches",
      eligibleYears: JSON.stringify(["1", "2", "3"]),
      status: "OPEN",
    },
  });

  const driveTech = await prisma.driveDomain.create({
    data: {
      driveId: dscDrive.id,
      domainId: dscTech.id,
      seats: 4,
      requirements: "Familiarity with Git, React/TypeScript or Python. Prior hackathon participation is a plus.",
      formUrl: "https://forms.google.com/sample-dsc-tech",
      questions: JSON.stringify([
        "What tech stack do you feel most comfortable building in?",
        "Share a link to your best project or GitHub profile.",
      ]),
    },
  });

  const driveDesign = await prisma.driveDomain.create({
    data: {
      driveId: dscDrive.id,
      domainId: dscDesign.id,
      seats: 3,
      requirements: "Experience with Figma, Illustrator, or 3D tools like Blender. Strong visual composition sense.",
      formUrl: "https://forms.google.com/sample-dsc-design",
      questions: JSON.stringify([
        "Which design tools do you use regularly?",
        "Describe your design process when starting a fresh brand or poster concept.",
      ]),
    },
  });

  const driveEvents = await prisma.driveDomain.create({
    data: {
      driveId: dscDrive.id,
      domainId: dscEvents.id,
      seats: 5,
      requirements: "Strong organizational skills, ability to manage stage timings and coordinate under pressure.",
      formUrl: "https://forms.google.com/sample-dsc-events",
      questions: JSON.stringify([
        "Have you organized any school or college fests previously?",
      ]),
    },
  });

  // Chandu applies to DSC Design Domain -> Status: INTERVIEW with meeting link!
  const chanduApp = await prisma.application.create({
    data: {
      driveId: dscDrive.id,
      driveDomainId: driveDesign.id,
      userId: chandu.id,
      answers: JSON.stringify({
        "Which design tools do you use regularly?": "Figma, Blender 3D, and Adobe Premiere Pro.",
        "Describe your design process when starting a fresh brand or poster concept.": "I start with color palettes and moodboards inspired by cyberpunk aesthetics, block out 3D geometry in Blender, then composite in Figma.",
      }),
      showcaseIds: JSON.stringify([chanduShowcase1.id, chanduShowcase3.id]),
      externalFormSubmitted: true,
      status: "INTERVIEW",
      reviewerNote: "Excellent 3D portfolio and reel work. Moving to technical interview.",
    },
  });

  // Scheduled interview for Chandu
  await prisma.interview.create({
    data: {
      applicationId: chanduApp.id,
      startsAt: new Date(Date.now() + 1 * 86400_000 + 4 * 3600_000), // Tomorrow 4:00 PM
      durationMin: 20,
      mode: "ONLINE",
      meetingUrl: "https://meet.google.com/cc-dsc-interview",
      notes: "Please have your Figma file and Blender viewport ready to screenshare (5 min demo).",
    },
  });

  console.log("Seeding club highlights & followers...");
  await prisma.clubHighlight.createMany({
    data: [
      {
        clubId: dsc.id,
        title: "PESU DevFest 2025 Flagship Conference",
        description: "Over 500 attendees, 12 developer tracks, and keynote sessions on distributed systems and foundation AI models.",
        category: "PAST_EVENT",
        mediaUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
        date: new Date(Date.now() - 60 * 86400_000),
        order: 1,
      },
      {
        clubId: dsc.id,
        title: "Google Cloud Study Jam Cohort Completion",
        description: "Trained and certified 140 students on Kubernetes, Cloud Run, and Vertex AI with 100% project completion.",
        category: "ACHIEVEMENT",
        mediaUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80",
        date: new Date(Date.now() - 30 * 86400_000),
        order: 2,
      },
      {
        clubId: acm.id,
        title: "ICPC Amritapuri Regionals 2025 Podium Finish",
        description: "PES University Team ranked 7th overall out of 120 qualifying teams at the ICPC Regional Finals.",
        category: "ACHIEVEMENT",
        mediaUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80",
        date: new Date(Date.now() - 45 * 86400_000),
        order: 1,
      },
      {
        clubId: kalakriti.id,
        title: "Golden Jubilee Heritage Campus Mural",
        description: "120-foot outdoor hand-painted mural celebrating 50 years of PES University history and student community.",
        category: "PAST_EVENT",
        mediaUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80",
        date: new Date(Date.now() - 90 * 86400_000),
        order: 1,
      },
      {
        clubId: eCell.id,
        title: "PESU Venture Mixer & Demo Day 2025",
        description: "Connected 18 campus student startups with active angel syndicates and pre-seed venture firms.",
        category: "PAST_EVENT",
        mediaUrl: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80",
        date: new Date(Date.now() - 20 * 86400_000),
        order: 1,
      },
      {
        clubId: shunya.id,
        title: "Simon Marais Math Competition Silver Medal",
        description: "PES University mathematics contingent placed 2nd in the South Asian division for competitive discrete mathematics.",
        category: "ACHIEVEMENT",
        mediaUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=80",
        date: new Date(Date.now() - 35 * 86400_000),
        order: 1,
      },
      {
        clubId: haya.id,
        title: "Formula Bharat 2025 Overall 3rd Place",
        description: "Our custom EV prototype FH-25 took podium honors in endurance and skidpad telemetry trials.",
        category: "ACHIEVEMENT",
        mediaUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&q=80",
        date: new Date(Date.now() - 50 * 86400_000),
        order: 1,
      },
      {
        clubId: rotaract.id,
        title: "Campus Blood Donation Drive: 450 Units Collected",
        description: "Partnered with Rotary TTK Blood Bank to collect 450 voluntary units from students and faculty.",
        category: "PAST_EVENT",
        mediaUrl: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=800&q=80",
        date: new Date(Date.now() - 40 * 86400_000),
        order: 1,
      },
    ],
  });

  await prisma.clubFollower.createMany({
    data: [
      { clubId: dsc.id, userId: chandu.id },
      { clubId: acm.id, userId: chandu.id },
      { clubId: dsc.id, userId: priya.id },
      { clubId: kalakriti.id, userId: priya.id },
      { clubId: acm.id, userId: aarav.id },
      { clubId: eCell.id, userId: aarav.id },
      { clubId: shunya.id, userId: chandu.id },
      { clubId: haya.id, userId: chandu.id },
      { clubId: shunya.id, userId: otherUsers[3].id },
      { clubId: shunya.id, userId: otherUsers[29].id },
      { clubId: haya.id, userId: otherUsers[8].id },
      { clubId: haya.id, userId: otherUsers[25].id },
      { clubId: rotaract.id, userId: otherUsers[4].id },
      { clubId: rotaract.id, userId: otherUsers[14].id },
      { clubId: toastmasters.id, userId: otherUsers[14].id },
      { clubId: toastmasters.id, userId: otherUsers[22].id },
      { clubId: dsc.id, userId: otherUsers[0].id },
      { clubId: dsc.id, userId: otherUsers[1].id },
      { clubId: dsc.id, userId: otherUsers[2].id },
      { clubId: acm.id, userId: otherUsers[7].id },
      { clubId: acm.id, userId: otherUsers[19].id },
      { clubId: ieee.id, userId: otherUsers[1].id },
      { clubId: ieee.id, userId: otherUsers[17].id },
    ],
  });

  console.log("Seeding communities with rich styling and approval-gated membership...");

  const commData = [
    {
      name: "Game Development & 3D Art",
      slug: "gamedev",
      desc: "For indie developers, level designers, HLSL shader artists, and Blender enthusiasts building games in Unity, Godot, and Unreal.",
      emoji: "Gamepad2",
      accent: "#8b5cf6",
      coverUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80",
      cardStyle: "banner",
      visibility: "PUBLIC",
      rules: ["Constructive code & asset reviews only", "No unauthorized asset piracy", "Credit team collaborators"],
      joinQuestion: "What game engine or 3D tool are you currently working with?",
      tags: ["Game Development", "Digital Art", "Coding"],
    },
    {
      name: "Indie Filmmakers & Cinema",
      slug: "filmmakers",
      desc: "Private collective of student directors, screenwriters, cinematographers, and colorists producing short films.",
      emoji: "Film",
      accent: "#0ea5e9",
      coverUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=1200&q=80",
      cardStyle: "glass",
      visibility: "PRIVATE",
      rules: ["Respect copyright and creative drafts", "Active contribution required"],
      joinQuestion: "What is your primary role on a film set (Directing / Editing / Sound / Camera)?",
      tags: ["Movies", "Photography", "Digital Art"],
    },
    {
      name: "Anime & Japanese Pop Culture",
      slug: "anime",
      desc: "Discussions on weekly seasonal anime, manga art analysis, light novels, and anime conventions.",
      emoji: "Tv",
      accent: "#ec4899",
      coverUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&q=80",
      cardStyle: "gradient",
      visibility: "PUBLIC",
      rules: ["Use spoiler tags for latest manga chapters", "Keep discourse polite and respectful"],
      tags: ["Anime", "Japanese Culture"],
    },
    {
      name: "Artificial Intelligence & Agents",
      slug: "ai",
      desc: "Practical agent architectures, local LLM inference, autonomous coding assistants, and PyTorch research papers.",
      emoji: "Cpu",
      accent: "#10b981",
      coverUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80",
      cardStyle: "banner",
      visibility: "PUBLIC",
      rules: ["Share code repositories whenever possible", "Benchmark claims rigorously"],
      tags: ["AI", "Coding", "Machine Learning"],
    },
    {
      name: "Japanese Language Learning",
      slug: "japanese",
      desc: "JLPT N5 through N2 preparation, kanji study groups, shadowing practice, and cultural nuances.",
      emoji: "BookOpen",
      accent: "#f43f5e",
      coverUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&q=80",
      cardStyle: "banner",
      visibility: "PUBLIC",
      rules: ["Hiragana & Katakana mastery encouraged before Kanji", "Gentle corrections"],
      tags: ["Japanese Culture", "Books"],
    },
    {
      name: "Open Source Guild & Linux Enthusiasts",
      slug: "open-source",
      desc: "Collaborating on upstream GitHub repos, building developer tools, kernel patching, and modern DevOps tooling.",
      emoji: "Terminal",
      accent: "#0284c7",
      coverUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80",
      cardStyle: "banner",
      visibility: "PUBLIC",
      rules: ["Always link public repos and PRs", "Constructive code reviews"],
      tags: ["Open Source", "Coding", "Cloud/DevOps"],
    },
    {
      name: "Algorithmic Coding & ICPC Circle",
      slug: "cp",
      desc: "For competitive programmers grinding Codeforces, AtCoder, and LeetCode. Daily problem breakdowns and post-contest discussions.",
      emoji: "Code",
      accent: "#f59e0b",
      coverUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
      cardStyle: "gradient",
      visibility: "PUBLIC",
      rules: ["No sharing solutions during live contests", "Explain time & space complexity"],
      tags: ["Competitive Programming", "Coding"],
    },
    {
      name: "Automotive Engineering & Formula Racing",
      slug: "automotive",
      desc: "Chassis simulation, EV powertrains, vehicle dynamics, telemetry sensors, and motorsports engineering.",
      emoji: "Gauge",
      accent: "#dc2626",
      coverUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1200&q=80",
      cardStyle: "banner",
      visibility: "PUBLIC",
      rules: ["Safety first in all mechanical workshops", "Share CAD models responsibly"],
      tags: ["Automotive", "Cars", "Robotics"],
    },
    {
      name: "Design Systems & Creative Interaction",
      slug: "design",
      desc: "UI/UX designers, typography geeks, and motion interaction specialists building intuitive student software.",
      emoji: "Layout",
      accent: "#8b5cf6",
      coverUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&q=80",
      cardStyle: "glass",
      visibility: "PUBLIC",
      rules: ["Provide actionable design critique", "Credit inspiration and Figma Community files"],
      tags: ["Design Systems", "Design", "Digital Art"],
    },
    {
      name: "Robotics, Hardware & Embedded Systems",
      slug: "robotics",
      desc: "ROS2 navigation, STM32 firmware, drone flight controllers, PCB layouts, and autonomous rovers.",
      emoji: "Cpu",
      accent: "#059669",
      coverUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=80",
      cardStyle: "banner",
      visibility: "PUBLIC",
      rules: ["Share schematic diagrams with pinouts", "Respect makerspace equipment"],
      tags: ["Robotics", "IoT", "Coding"],
    },
    {
      name: "Bioinformatics & Computational Biology",
      slug: "biotech",
      desc: "Protein folding simulations, genomic sequence alignment, computational neuroscience, and synthetic biology.",
      emoji: "Dna",
      accent: "#0d9488",
      coverUrl: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&q=80",
      cardStyle: "gradient",
      visibility: "PUBLIC",
      rules: ["Cite peer-reviewed papers when discussing claims", "Open source biology tools only"],
      tags: ["Biotech", "Research", "AI"],
    },
  ];

  const commMap = new Map<string, string>(); // slug -> id
  for (const c of commData) {
    const created = await prisma.community.create({
      data: {
        name: c.name,
        slug: c.slug,
        description: c.desc,
        emoji: c.emoji,
        accentColor: c.accent,
        coverUrl: c.coverUrl,
        cardStyle: c.cardStyle,
        visibility: c.visibility,
        rules: JSON.stringify(c.rules),
        joinQuestion: c.joinQuestion,
        tags: JSON.stringify(c.tags),
        createdById: aarav.id,
      },
    });
    commMap.set(c.slug, created.id);
  }

  // Memberships with engagement levels (1: Curious, 2: Active, 3: Devoted)
  await prisma.communityMember.create({
    data: { communityId: commMap.get("gamedev")!, userId: chandu.id, role: "MOD", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("gamedev")!, userId: aarav.id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("gamedev")!, userId: otherUsers[5].id, role: "MEMBER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("ai")!, userId: chandu.id, role: "MEMBER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("ai")!, userId: priya.id, role: "MEMBER", level: 2 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("ai")!, userId: otherUsers[2].id, role: "MOD", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("anime")!, userId: chandu.id, role: "MEMBER", level: 2 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("anime")!, userId: otherUsers[13].id, role: "MEMBER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("filmmakers")!, userId: aarav.id, role: "OWNER", level: 3 },
  });

  // Memberships for new communities
  await prisma.communityMember.create({
    data: { communityId: commMap.get("open-source")!, userId: chandu.id, role: "MEMBER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("open-source")!, userId: otherUsers[19].id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("open-source")!, userId: otherUsers[12].id, role: "MOD", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("cp")!, userId: otherUsers[3].id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("cp")!, userId: otherUsers[29].id, role: "MEMBER", level: 2 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("automotive")!, userId: otherUsers[8].id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("automotive")!, userId: otherUsers[25].id, role: "MOD", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("design")!, userId: priya.id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("design")!, userId: otherUsers[27].id, role: "MOD", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("robotics")!, userId: otherUsers[1].id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("robotics")!, userId: otherUsers[30].id, role: "MOD", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("biotech")!, userId: otherUsers[21].id, role: "OWNER", level: 3 },
  });
  await prisma.communityMember.create({
    data: { communityId: commMap.get("biotech")!, userId: otherUsers[35].id, role: "MOD", level: 3 },
  });

  // Join Request for demo: Chandu requests to join the private Filmmakers community
  await prisma.joinRequest.create({
    data: {
      communityId: commMap.get("filmmakers")!,
      userId: chandu.id,
      answer: "I handle cinematic sound design and Blender 3D environment tracking.",
      status: "PENDING",
    },
  });

  console.log("Seeding Reddit-style forum posts with attachments, flairs, and voting...");

  const post1 = await prisma.post.create({
    data: {
      authorId: aarav.id,
      communityId: commMap.get("gamedev")!,
      type: "DISCUSSION",
      title: "How we optimized procedural voxel terrain to run at 120 FPS on Mac M-series chips",
      body: "We transitioned our voxel mesh generation from CPU worker threads to a compute shader pipeline using Metal and OpenGL. Here is the architectural breakdown of memory buffers and occlusion culling.",
      flair: "Tech Deepdive",
      score: 14,
      pinned: true,
      tags: JSON.stringify(["Game Development", "Optimization"]),
      attachments: {
        create: [
          {
            ownerType: "POST",
            ownerId: "temp",
            url: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&q=80",
            name: "benchmark_comparison.png",
            mime: "image/png",
            size: 102400,
            kind: "image",
            uploaderId: aarav.id,
          },
        ],
      },
    },
  });

  // Threaded replies on Post 1
  const comment1 = await prisma.comment.create({
    data: {
      postId: post1.id,
      authorId: chandu.id,
      body: "Insane speedup! Did you run into any cache thrashing when reading adjacent voxel chunks in the vertex shader?",
      score: 4,
    },
  });

  await prisma.comment.create({
    data: {
      postId: post1.id,
      authorId: aarav.id,
      parentId: comment1.id, // Nested reply!
      body: "Great catch. We packed chunk neighbor flags into a single 32-bit bitmask to keep memory bandwidth minimal.",
      score: 3,
    },
  });

  // Post 2: Open Source Community
  const post2 = await prisma.post.create({
    data: {
      authorId: otherUsers[19].id, // rust_ace
      communityId: commMap.get("open-source")!,
      type: "DISCUSSION",
      title: "Walkthrough: Compiling and running Linux kernel 6.8 with custom eBPF probes for UE22CS251 lab",
      body: "If you're taking the Operating Systems course this semester, here is the complete step-by-step for setting up a QEMU virtual testbed with minimal config. Avoids lengthy full compiles and gives instant boots.",
      flair: "Tutorial",
      score: 22,
      pinned: true,
      tags: JSON.stringify(["Open Source", "Linux", "Kernel"]),
    },
  });
  await prisma.comment.create({
    data: {
      postId: post2.id,
      authorId: chandu.id,
      body: "This saved me 2 hours of waiting on make -j8. The tinyconfig flag is a gamechanger.",
      score: 5,
    },
  });
  await prisma.comment.create({
    data: {
      postId: post2.id,
      authorId: otherUsers[12].id, // k8s_harsha
      body: "Awesome guide! Added this to the PES Open Source wiki as well.",
      score: 3,
    },
  });

  // Post 3: CP Community
  const post3 = await prisma.post.create({
    data: {
      authorId: otherUsers[3].id, // varun_cf
      communityId: commMap.get("cp")!,
      type: "DISCUSSION",
      title: "ICPC Regional Preparation: Top 15 Tree DP & Heavy-Light Decomposition Patterns",
      body: "Analyzing the most frequent dynamic programming on trees problems from past Amritapuri & Kanpur regionals. Includes rerooting technique templates and LCA optimization.",
      flair: "Competitive Programming",
      score: 19,
      tags: JSON.stringify(["Competitive Programming", "Algorithms"]),
    },
  });
  await prisma.comment.create({
    data: {
      postId: post3.id,
      authorId: otherUsers[29].id, // math_mind
      body: "The rerooting DP breakdown cleared up a problem I was stuck on for 3 days. Thanks Varun!",
      score: 4,
    },
  });

  // Post 4: AI Community
  const post4 = await prisma.post.create({
    data: {
      authorId: otherUsers[2].id, // algo_queen
      communityId: commMap.get("ai")!,
      type: "DISCUSSION",
      title: "Running quantized 7B and 8B models locally at 40 tokens/sec using llama.cpp and Metal",
      body: "Tested GGUF Q4_K_M quantizations on M2/M3 MacBooks. Memory bandwidth scaling analysis and prompt evaluation metrics compared to full 16-bit weights.",
      flair: "Benchmarks",
      score: 28,
      tags: JSON.stringify(["AI", "Local LLMs", "Quantization"]),
    },
  });
  await prisma.comment.create({
    data: {
      postId: post4.id,
      authorId: otherUsers[16].id, // neuro_dev
      body: "The Q4_K_M quantization shows virtually zero perplexity degradation on Indic translation benchmarks. Super impressive.",
      score: 6,
    },
  });

  console.log("Seeding events with Going/Interested separation, Go Together matching, and Pending Proofs...");

  // Event 1: AI Hackathon (Official club flagship hosted by DSC)
  const hackathon = await prisma.event.create({
    data: {
      title: "PESU AI Genesis Hackathon 2026",
      description: "36-hour flagship on-campus hackathon building empathetic AI agents and accessible technologies.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 4 * 86400_000),
      location: "RR Campus, Golden Jubilee Block, 6th Floor",
      posterUrl: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&q=80",
      isHackathon: true,
      clubId: dsc.id,
      tags: JSON.stringify(["AI", "Hackathons", "Coding"]),
      capacity: 250,
      visibility: "CAMPUS",
    },
  });

  // Event 1b: Web3 & FinTech Buildathon (Official ACM Hackathon)
  const hackathonWeb3 = await prisma.event.create({
    data: {
      title: "PES Web3 & FinTech Buildathon 2026",
      description: "Build high-throughput smart contracts, decentralized identity proofs, and automated finance pipelines.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 10 * 86400_000),
      location: "EC Campus, Seminar Hall 2, Ground Floor",
      posterUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=1200&q=80",
      isHackathon: true,
      clubId: acm.id,
      tags: JSON.stringify(["Web3", "Hackathons", "Coding", "FinTech"]),
      capacity: 200,
      visibility: "CAMPUS",
    },
  });

  // Event 1c: Smart Campus IoT & Hardware Hack 2026 (Official IEEE Hackathon)
  const hackathonIot = await prisma.event.create({
    data: {
      title: "Smart Campus IoT & Hardware Hack 2026",
      description: "Sensor networks, embedded microcontrollers, edge compute nodes, and green campus telemetry.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 18 * 86400_000),
      location: "RR Campus, Tech Park Hardware Lab, 4th Floor",
      posterUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80",
      isHackathon: true,
      clubId: ieee.id,
      tags: JSON.stringify(["Hardware", "IoT", "Hackathons", "Robotics"]),
      capacity: 150,
      visibility: "CAMPUS",
    },
  });

  // Event 1d: PES Open Source Hackathon 2026 (Official ACM Hackathon)
  const hackathonOpenSource = await prisma.event.create({
    data: {
      title: "PES Open Source Hackathon 2026",
      description: "Contribute to critical open source repositories, build offline-first Linux tools, and develop open developer infrastructure.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 12 * 86400_000),
      location: "RR Campus, Tech Lounge, BE Block 3rd Floor",
      posterUrl: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80",
      isHackathon: true,
      clubId: acm.id,
      tags: JSON.stringify(["Open Source", "Coding", "Hackathons"]),
      capacity: 180,
      visibility: "CAMPUS",
    },
  });

  // Event 1e: Designathon 2026: Next-Gen Interfaces (Official Kalakriti Hackathon)
  const hackathonDesign = await prisma.event.create({
    data: {
      title: "Designathon 2026: Next-Gen Interfaces",
      description: "24-hour sprint crafting accessible, multimodal, and culturally adapted UI/UX designs for next billion internet users.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 16 * 86400_000),
      location: "RR Campus, Architecture & Design Studio, 5th Floor",
      posterUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&q=80",
      isHackathon: true,
      clubId: kalakriti.id,
      tags: JSON.stringify(["Design Systems", "Design", "Hackathons"]),
      capacity: 160,
      visibility: "CAMPUS",
    },
  });

  // Event 2: Official Club Fest — The Brain Trust Quiz Club
  await prisma.event.create({
    data: {
      title: "The Brain Trust: Inter-Department Campus Quiz 2026",
      description: "Pub-quiz style team trivia tournament across pop culture, science, sports, and tech history. Cash prizes & trophies.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 5 * 86400_000),
      location: "F-Block Auditorium, RR Campus",
      clubId: quizClub.id,
      posterUrl: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=1200&q=80",
      tags: JSON.stringify(["Trivia", "Literary", "Competition"]),
      capacity: 180,
      visibility: "CAMPUS",
    },
  });

  // Event 3: Official Club Fest — ACM PESU Algorithmic Showdown
  await prisma.event.create({
    data: {
      title: "ACM Algorithmic Showdown & ICPC Sprint",
      description: "Intensive 4-hour live contest and post-mortem breakdown of graph algorithms and dynamic programming patterns.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 8 * 86400_000),
      location: "Tech Lounge, BE Block, 3rd Floor",
      clubId: acm.id,
      posterUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
      tags: JSON.stringify(["Coding", "Competitive Programming", "Algorithms"]),
      capacity: 120,
      visibility: "CAMPUS",
    },
  });

  // Event 3b: TEDxPESUniversity 2026 (Toastmasters & Campus)
  await prisma.event.create({
    data: {
      title: "TEDxPESUniversity 2026: Frontiers of Possibility",
      description: "Annual ideas festival featuring student innovators, venture founders, neuroscientists, and environmental pioneers.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 20 * 86400_000),
      location: "Golden Jubilee Main Auditorium, RR Campus",
      clubId: toastmasters.id,
      posterUrl: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&q=80",
      tags: JSON.stringify(["Debating", "Public Speaking", "Innovation"]),
      capacity: 400,
      visibility: "CAMPUS",
    },
  });

  // Event 3c: PES RoboWars & Autonomous Drone Cup 2026
  await prisma.event.create({
    data: {
      title: "PES RoboWars & Autonomous Drone Cup 2026",
      description: "Combat robotics arena battles, precision FPV drone obstacle courses, and autonomous maze solving demonstrations.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 22 * 86400_000),
      location: "Indoor Sports Complex, RR Campus",
      clubId: ieee.id,
      posterUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&q=80",
      tags: JSON.stringify(["Robotics", "Hardware", "Competition"]),
      capacity: 300,
      visibility: "CAMPUS",
    },
  });

  // Event 3d: Alcoding 48-Hour Speedrun Challenge
  await prisma.event.create({
    data: {
      title: "Alcoding 48-Hour Speedrun Challenge",
      description: "Solve algorithmic puzzles, discrete math challenges, and fast optimization bottlenecks against time.",
      kind: "OFFICIAL",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 7 * 86400_000),
      location: "BE Block Computing Lab 4, RR Campus",
      clubId: shunya.id,
      posterUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&q=80",
      tags: JSON.stringify(["Competitive Programming", "Algorithms", "Coding"]),
      capacity: 150,
      visibility: "CAMPUS",
    },
  });

  // Event 4: Anime Film Night (Community Meetup — specific to joined community members)
  const animeScreening = await prisma.event.create({
    data: {
      title: "Makoto Shinkai Film Night: Suzume Screening",
      description: "Screening + open discussion on background art composition, Radwimps soundtrack, and folklore symbolism.",
      kind: "MEETUP",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 2 * 86400_000),
      location: "RR Campus, Open Air Amphitheatre",
      hostCommunityId: commMap.get("anime"),
      posterUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1200&q=80",
      tags: JSON.stringify(["Anime", "Japanese Culture"]),
      capacity: 150,
      visibility: "COMMUNITY",
    },
  });

  // Event 5: Community Meetup (Unofficial Game Dev Community Meetup)
  await prisma.event.create({
    data: {
      title: "Game Dev Show & Tell: Playable Prototypes",
      description: "Bring your laptop, grab some iced coffee, and playtest each other's work-in-progress games.",
      kind: "MEETUP",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 3 * 86400_000),
      location: "RR Campus Food Court, 2nd Floor Corner Booths",
      hostCommunityId: commMap.get("gamedev"),
      createdById: chandu.id,
      tags: JSON.stringify(["Meetup", "Game Development"]),
      visibility: "COMMUNITY",
    },
  });

  // Event 5b: Open Source Meetup
  await prisma.event.create({
    data: {
      title: "Rust Systems Programming Code Jam",
      description: "Hack on memory-safe utilities, write custom Linux CLI tools, and discuss async Tokio patterns.",
      kind: "MEETUP",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 5 * 86400_000),
      location: "Tech Park Discussion Booths, 3rd Floor",
      hostCommunityId: commMap.get("open-source"),
      createdById: otherUsers[19].id,
      tags: JSON.stringify(["Open Source", "Coding", "Rust"]),
      visibility: "COMMUNITY",
    },
  });

  // Event 5c: Design Workshop
  await prisma.event.create({
    data: {
      title: "Figma to Code Component Workshop",
      description: "Translate Figma auto-layout designs directly into production Tailwind CSS and React components.",
      kind: "MEETUP",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 9 * 86400_000),
      location: "Design Studio 2, Architecture Block",
      hostCommunityId: commMap.get("design"),
      createdById: priya.id,
      tags: JSON.stringify(["Design Systems", "Design", "React"]),
      visibility: "COMMUNITY",
    },
  });

  // Event 5d: Automotive Lab Night
  await prisma.event.create({
    data: {
      title: "EV Powertrain & Telemetry Lab Night",
      description: "Live sensor logging setup, CAN bus packet sniffers, and battery temperature monitoring for Team Haya.",
      kind: "MEETUP",
      status: "APPROVED",
      startsAt: new Date(Date.now() + 11 * 86400_000),
      location: "Mechanical Workshop Lab B, Basement",
      hostCommunityId: commMap.get("automotive"),
      createdById: otherUsers[8].id,
      tags: JSON.stringify(["Automotive", "Cars", "Robotics"]),
      visibility: "COMMUNITY",
    },
  });

  // Event 6 & 7: Pending Events for Admin Approval Demo!
  await prisma.event.create({
    data: {
      title: "National Student Robotics Championship 2026",
      description: "Line followers, autonomous obstacle navigators, and battlebots in the main sports complex arena.",
      kind: "OFFICIAL",
      status: "PENDING", // Visible in /admin for review!
      startsAt: new Date(Date.now() + 14 * 86400_000),
      location: "Indoor Sports Complex, RR Campus",
      clubId: ieee.id,
      createdById: otherUsers[1].id,
      posterUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&q=80",
      proofUrls: JSON.stringify([
        "https://raw.githubusercontent.com/mozilla/pdf.js/master/web/compressed.tracemonkey-pldi-09.pdf",
      ]),
      registrationMode: "EXTERNAL",
      registrationUrl: "https://robotics-pesu.org",
      tags: JSON.stringify(["Robotics", "Competition"]),
      visibility: "CAMPUS",
    },
  });

  await prisma.event.create({
    data: {
      title: "Acoustic Unplugged Jam by Campus Musicians",
      description: "Evening musical jam session under the library trees. Bring your guitars and cajons.",
      kind: "CAMPUS",
      status: "PENDING",
      startsAt: new Date(Date.now() + 6 * 86400_000),
      location: "Library Courtyard Lawn, RR Campus",
      createdById: otherUsers[10].id,
      proofUrls: JSON.stringify([
        "https://raw.githubusercontent.com/mozilla/pdf.js/master/web/compressed.tracemonkey-pldi-09.pdf",
      ]),
      registrationMode: "NONE",
      tags: JSON.stringify(["Music", "Cultural"]),
      visibility: "CAMPUS",
    },
  });

  // RSVPs with Looking for Company & Privacy
  // On Anime screening: Chandu is Going (Looking for company: true)
  await prisma.eventParticipant.create({
    data: {
      userId: chandu.id,
      eventId: animeScreening.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForCompany: true,
    },
  });
  // Aarav is Going
  await prisma.eventParticipant.create({
    data: {
      userId: aarav.id,
      eventId: animeScreening.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForCompany: true,
    },
  });
  // Priya is Interested
  await prisma.eventParticipant.create({
    data: {
      userId: priya.id,
      eventId: animeScreening.id,
      status: "INTERESTED",
      visibility: "PUBLIC",
      lookingForCompany: true,
    },
  });

  // More participants on anime screening
  for (let idx = 0; idx < 12; idx++) {
    await prisma.eventParticipant.create({
      data: {
        userId: otherUsers[idx].id,
        eventId: animeScreening.id,
        status: idx % 2 === 0 ? "GOING" : "INTERESTED",
        visibility: idx % 4 === 0 ? "HIDDEN" : "PUBLIC",
        lookingForCompany: idx % 3 === 0,
      },
    });
  }

  // Hackathon RSVPs - Hackathon 1 (AI Genesis)
  await prisma.eventParticipant.create({
    data: { userId: chandu.id, eventId: hackathon.id, status: "GOING", visibility: "PUBLIC" },
  });
  await prisma.eventParticipant.create({
    data: { userId: aarav.id, eventId: hackathon.id, status: "GOING", visibility: "PUBLIC" },
  });
  // Priya is looking for an AI hackathon team!
  await prisma.eventParticipant.create({
    data: {
      userId: priya.id,
      eventId: hackathon.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "UI/UX & Product Designer",
      teamBio: "Experienced Figma designer ready to build clean, intuitive hackathon interfaces.",
    },
  });

  const freeAgentRoles = [
    { role: "Frontend Developer", bio: "Fast React & Tailwind CSS builder. Eager to integrate agent pipelines." },
    { role: "ML Engineer", bio: "PyTorch & HuggingFace models. Fine-tuning local SLMs and prompt engineering." },
    { role: "Backend & Systems", bio: "Express, PostgreSQL, Docker, and distributed worker queues." },
  ];
  for (let idx = 0; idx < otherUsers.length; idx++) {
    const isFreeAgent = idx < 3;
    await prisma.eventParticipant.create({
      data: {
        userId: otherUsers[idx].id,
        eventId: hackathon.id,
        status: idx % 3 === 0 ? "INTERESTED" : "GOING",
        visibility: idx % 5 === 0 ? "HIDDEN" : "PUBLIC",
        lookingForTeam: isFreeAgent,
        teamRole: isFreeAgent ? freeAgentRoles[idx].role : null,
        teamBio: isFreeAgent ? freeAgentRoles[idx].bio : null,
      },
    });
  }

  // Hackathon RSVPs - Hackathon 2 (Web3 & FinTech)
  // Chandu is a Free Agent in Web3 Hackathon!
  await prisma.eventParticipant.create({
    data: {
      userId: chandu.id,
      eventId: hackathonWeb3.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "Frontend & Web3 Engineer",
      teamBio: "Ethers.js, wagmi, responsive modern dashboards and smart contract interaction.",
    },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[3].id,
      eventId: hackathonWeb3.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "Solidity Developer",
      teamBio: "Smart contract development and security audits.",
    },
  });
  await prisma.eventParticipant.create({
    data: { userId: otherUsers[4].id, eventId: hackathonWeb3.id, status: "GOING", visibility: "PUBLIC" },
  });

  // Hackathon RSVPs - Hackathon 3 (IoT)
  await prisma.eventParticipant.create({
    data: { userId: chandu.id, eventId: hackathonIot.id, status: "INTERESTED", visibility: "PUBLIC" },
  });
  await prisma.eventParticipant.create({
    data: { userId: otherUsers[1].id, eventId: hackathonIot.id, status: "GOING", visibility: "PUBLIC" },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[17].id,
      eventId: hackathonIot.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "Embedded Firmware Engineer",
      teamBio: "STM32 & ESP32 driver development, FreeRTOS tasks, and I2C/SPI sensor interfaces.",
    },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[30].id,
      eventId: hackathonIot.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "ROS2 Navigation Engineer",
      teamBio: "Autonomous SLAM mapping, sensor fusion with depth cameras, and motor PID control.",
    },
  });

  // Hackathon RSVPs - Hackathon 4 (Open Source)
  await prisma.eventParticipant.create({
    data: { userId: chandu.id, eventId: hackathonOpenSource.id, status: "GOING", visibility: "PUBLIC" },
  });
  await prisma.eventParticipant.create({
    data: { userId: otherUsers[19].id, eventId: hackathonOpenSource.id, status: "GOING", visibility: "PUBLIC" },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[12].id,
      eventId: hackathonOpenSource.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "DevOps & Cloud Architect",
      teamBio: "Docker containers, multi-stage CI/CD pipelines, and production Kubernetes helm charts.",
    },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[33].id,
      eventId: hackathonOpenSource.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "Systems & CLI Developer",
      teamBio: "Fast async Rust and Go utilities, zero-allocation serialization, and UNIX pipelines.",
    },
  });

  // Hackathon RSVPs - Hackathon 5 (Designathon)
  await prisma.eventParticipant.create({
    data: {
      userId: priya.id,
      eventId: hackathonDesign.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "Lead Design Strategist",
      teamBio: "Design token architecture, accessibility audits, and Figma responsive variants.",
    },
  });
  await prisma.eventParticipant.create({
    data: { userId: otherUsers[27].id, eventId: hackathonDesign.id, status: "GOING", visibility: "PUBLIC" },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[9].id,
      eventId: hackathonDesign.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "UI/UX Prototyper",
      teamBio: "High fidelity micro-interactions, spring physics animations, and React frontend polish.",
    },
  });
  await prisma.eventParticipant.create({
    data: {
      userId: otherUsers[18].id,
      eventId: hackathonDesign.id,
      status: "GOING",
      visibility: "PUBLIC",
      lookingForTeam: true,
      teamRole: "3D Asset Designer",
      teamBio: "Stylized low-poly 3D models, Blender asset kits, and WebGL three.js integration.",
    },
  });

  console.log("Seeding hackathon team slots...");

  // NeuroAI Team (Hackathon 1)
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

  await prisma.teamMember.create({
    data: { teamId: neuroAi.id, userId: aarav.id, slotId: slotMl.id },
  });

  // ChainForge Team (Hackathon 2)
  const chainForge = await prisma.team.create({
    data: {
      name: "ChainForge",
      project: "Decentralized Micro-Grants for Campus Research",
      description: "Quadratic funding and transparent escrow contracts for university student researchers.",
      leaderId: otherUsers[4].id,
      eventId: hackathonWeb3.id,
      tags: JSON.stringify(["Web3", "Hackathons"]),
      deadline: new Date(Date.now() + 10 * 86400_000),
    },
  });

  const slotDeFi = await prisma.teamSlot.create({
    data: {
      teamId: chainForge.id,
      role: "Frontend & Web3 Engineer",
      skills: JSON.stringify(["React", "TypeScript", "Web3"]),
      needed: 1,
    },
  });

  await prisma.teamMember.create({
    data: { teamId: chainForge.id, userId: otherUsers[4].id, slotId: slotDeFi.id },
  });

  // VisionGuard Team (Hackathon 3)
  const visionGuard = await prisma.team.create({
    data: {
      name: "VisionGuard",
      project: "Edge Drone Vision with Realtime Thermal Telemetry",
      description: "Autonomous quadcopter payload detecting heat anomalies in server rooms and outdoor electrical transformers.",
      leaderId: otherUsers[1].id, // drone_craft
      eventId: hackathonIot.id,
      tags: JSON.stringify(["Hardware", "IoT", "Robotics"]),
      deadline: new Date(Date.now() + 18 * 86400_000),
    },
  });

  const slotVgFirmware = await prisma.teamSlot.create({
    data: {
      teamId: visionGuard.id,
      role: "Embedded Firmware Engineer",
      skills: JSON.stringify(["C++", "IoT"]),
      needed: 1,
    },
  });
  const slotVgVision = await prisma.teamSlot.create({
    data: {
      teamId: visionGuard.id,
      role: "Computer Vision Specialist",
      skills: JSON.stringify(["Python", "Machine Learning"]),
      needed: 1,
    },
  });

  await prisma.teamMember.create({
    data: { teamId: visionGuard.id, userId: otherUsers[1].id, slotId: slotVgFirmware.id },
  });

  // FossForge Team (Hackathon 4)
  const fossForge = await prisma.team.create({
    data: {
      name: "FossForge",
      project: "Offline-First Peer-to-Peer Git Sync over Bluetooth Mesh",
      description: "Collaborative code syncing across laptops during campus connectivity outages without central servers.",
      leaderId: otherUsers[19].id, // rust_ace
      eventId: hackathonOpenSource.id,
      tags: JSON.stringify(["Open Source", "Coding"]),
      deadline: new Date(Date.now() + 12 * 86400_000),
    },
  });

  const slotFossSystems = await prisma.teamSlot.create({
    data: {
      teamId: fossForge.id,
      role: "Systems Programmer (Rust)",
      skills: JSON.stringify(["Rust", "C++", "Backend"]),
      needed: 1,
    },
  });
  const slotFossUi = await prisma.teamSlot.create({
    data: {
      teamId: fossForge.id,
      role: "Desktop UI Engineer (Tauri)",
      skills: JSON.stringify(["React", "TypeScript", "UI/UX"]),
      needed: 1,
    },
  });

  await prisma.teamMember.create({
    data: { teamId: fossForge.id, userId: otherUsers[19].id, slotId: slotFossSystems.id },
  });

  // NexusDesign Team (Hackathon 5)
  const nexusDesign = await prisma.team.create({
    data: {
      name: "NexusDesign",
      project: "Multilingual Voice-First Healthcare Companion for Rural Clinics",
      description: "Touch-free conversational medical record logging for primary healthcare workers in Kannada and Hindi.",
      leaderId: otherUsers[27].id, // ui_craft
      eventId: hackathonDesign.id,
      tags: JSON.stringify(["Design Systems", "Design", "UI/UX"]),
      deadline: new Date(Date.now() + 16 * 86400_000),
    },
  });

  const slotNexusUx = await prisma.teamSlot.create({
    data: {
      teamId: nexusDesign.id,
      role: "Design Systems Architect",
      skills: JSON.stringify(["Figma", "UI/UX"]),
      needed: 1,
    },
  });
  const slotNexusFrontend = await prisma.teamSlot.create({
    data: {
      teamId: nexusDesign.id,
      role: "Frontend Prototyper",
      skills: JSON.stringify(["React", "TypeScript", "Tailwind CSS"]),
      needed: 1,
    },
  });

  await prisma.teamMember.create({
    data: { teamId: nexusDesign.id, userId: otherUsers[27].id, slotId: slotNexusUx.id },
  });

  // Connections
  await prisma.connection.create({
    data: {
      fromId: chandu.id,
      toId: aarav.id,
      status: "ACCEPTED",
      reason: "SHARED_INTEREST",
      message: "Hey Aarav! Saw you're working with Unity and procedural shaders. Would love to connect!",
    },
  });
  await prisma.connection.create({
    data: {
      fromId: chandu.id,
      toId: priya.id,
      status: "ACCEPTED",
      reason: "PROJECT",
      message: "Hey Priya, loved your PESUnify design tokens. Let's collaborate!",
    },
  });
  await prisma.connection.create({
    data: {
      fromId: chandu.id,
      toId: otherUsers[5].id, // tanmay_dev
      status: "ACCEPTED",
      reason: "SHARED_INTEREST",
      message: "Hey Tanmay! Fellow shader tinkerer here. Let's swap compute shader techniques.",
    },
  });

  // Resources
  const r1 = await prisma.resource.create({
    data: {
      title: "Operating Systems (UE22CS251) Comprehensive Unit 1-4 Formula & Semaphore Sheet",
      kind: "CHEATSHEET",
      description: "Process synchronization solutions, Peterson's algorithm, Banker's avoidance, and LRU page replacement walk-throughs.",
      department: "CSE",
      semester: 4,
      subject: "Operating Systems",
      unit: "All Units",
      communityId: commMap.get("ai"),
      url: "https://pesu.pes.edu",
      uploaderId: chandu.id,
    },
  });

  await prisma.resourceRating.create({
    data: { resourceId: r1.id, userId: aarav.id, stars: 5 },
  });
  await prisma.resourceRating.create({
    data: { resourceId: r1.id, userId: priya.id, stars: 5 },
  });

  const r2 = await prisma.resource.create({
    data: {
      title: "Design & Analysis of Algorithms (DAA) Dynamic Programming & Graph Algorithms Master Sheet",
      kind: "CHEATSHEET",
      description: "Recurrence relations, memoization templates, Dijkstra, Bellman-Ford, Floyd-Warshall, and Kruskal walkthroughs.",
      department: "CSE",
      semester: 4,
      subject: "Design and Analysis of Algorithms",
      unit: "Units 2-4",
      communityId: commMap.get("cp"),
      url: "https://pesu.pes.edu",
      uploaderId: otherUsers[3].id, // varun_cf
    },
  });
  await prisma.resourceRating.create({ data: { resourceId: r2.id, userId: chandu.id, stars: 5 } });
  await prisma.resourceRating.create({ data: { resourceId: r2.id, userId: aarav.id, stars: 5 } });

  const r3 = await prisma.resource.create({
    data: {
      title: "Database Management Systems (DBMS) Normalization & SQL Triggers Guide",
      kind: "NOTES",
      description: "1NF through BCNF decomposition rules with canonical cover algorithms, ACID properties, and trigger templates.",
      department: "CSE",
      semester: 4,
      subject: "Database Management Systems",
      unit: "Units 3-4",
      communityId: commMap.get("open-source"),
      url: "https://pesu.pes.edu",
      uploaderId: otherUsers[7].id, // hack_nikhil
    },
  });
  await prisma.resourceRating.create({ data: { resourceId: r3.id, userId: chandu.id, stars: 5 } });
  await prisma.resourceRating.create({ data: { resourceId: r3.id, userId: priya.id, stars: 4 } });

  const r4 = await prisma.resource.create({
    data: {
      title: "Linear Algebra & Probability for Machine Learning: SVD and PCA Worked Examples",
      kind: "PYQ",
      description: "Step-by-step diagonalization, Eigenvalue decomposition, SVD matrices, and Gaussian distributions with past ESA solutions.",
      department: "AIML",
      semester: 4,
      subject: "Mathematics for Machine Learning",
      unit: "All Units",
      communityId: commMap.get("ai"),
      url: "https://pesu.pes.edu",
      uploaderId: otherUsers[2].id, // algo_queen
    },
  });
  await prisma.resourceRating.create({ data: { resourceId: r4.id, userId: aarav.id, stars: 5 } });
  await prisma.resourceRating.create({ data: { resourceId: r4.id, userId: otherUsers[15].id, stars: 5 } });

  const r5 = await prisma.resource.create({
    data: {
      title: "Digital Signal Processing (DSP) Filter Design Formulas & FFT Butterfly Diagrams",
      kind: "CHEATSHEET",
      description: "Butterworth & Chebyshev IIR filters, bilinear transformation equations, and Radix-2 decimation-in-time FFT.",
      department: "ECE",
      semester: 4,
      subject: "Digital Signal Processing",
      unit: "Units 1-3",
      url: "https://pesu.pes.edu",
      uploaderId: otherUsers[1].id, // drone_craft
    },
  });
  await prisma.resourceRating.create({ data: { resourceId: r5.id, userId: otherUsers[17].id, stars: 5 } });

  const r6 = await prisma.resource.create({
    data: {
      title: "Computer Networks (UE22CS252) TCP/IP Socket Programming Lab Manual & Wireshark Labs",
      kind: "LAB_MANUAL",
      description: "POSIX socket setup in C/Python, subnetting calculations, sliding window flow control, and packet capture traces.",
      department: "CSE",
      semester: 4,
      subject: "Computer Networks",
      unit: "Lab Units",
      communityId: commMap.get("open-source"),
      url: "https://pesu.pes.edu",
      uploaderId: otherUsers[12].id, // k8s_harsha
    },
  });
  await prisma.resourceRating.create({ data: { resourceId: r6.id, userId: chandu.id, stars: 5 } });

  const r7 = await prisma.resource.create({
    data: {
      title: "Vehicle Dynamics & Suspension Geometry Primer: Roll Centers and Camber Curves",
      kind: "NOTES",
      description: "Quarter-car model equations, tire slip angles, Ackermann steering geometry, and suspension kinematics for Formula Student.",
      department: "MECH",
      semester: 4,
      subject: "Automotive Engineering",
      unit: "Chassis & Dynamics",
      communityId: commMap.get("automotive"),
      url: "https://pesu.pes.edu",
      uploaderId: otherUsers[25].id, // rev_racer
    },
  });
  await prisma.resourceRating.create({ data: { resourceId: r7.id, userId: otherUsers[8].id, stars: 5 } });

  console.log("Seed completed successfully!");
  console.log("Demo logins (password for all: demo1234):");
  console.log(" - Window L: chandu@pesu.pes.edu (Chandan N., CSE Sem 4)");
  console.log(" - Window R: aarav@pesu.pes.edu (Aarav Sharma, 84% Match, DSC President)");
  console.log(" - Teammate: priya@pesu.pes.edu (Priya Rao, DSC Head of Design)");
  console.log(" - Admin:    admin@pesu.pes.edu (Moderator desk with pending events)");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
