// Shared vocabulary for onboarding, matching and intent parsing.

export const INTERESTS: { name: string; emoji: string }[] = [
  { name: "Anime", emoji: "" },
  { name: "Gaming", emoji: "" },
  { name: "Music", emoji: "" },
  { name: "Digital Art", emoji: "" },
  { name: "Photography", emoji: "" },
  { name: "Fitness", emoji: "" },
  { name: "Cars", emoji: "" },
  { name: "Coding", emoji: "" },
  { name: "AI", emoji: "" },
  { name: "Robotics", emoji: "" },
  { name: "Movies", emoji: "" },
  { name: "Books", emoji: "" },
  { name: "Travel", emoji: "" },
  { name: "Japanese Culture", emoji: "" },
  { name: "Entrepreneurship", emoji: "" },
  { name: "Design", emoji: "" },
  { name: "Sports", emoji: "" },
  { name: "Game Development", emoji: "" },
  { name: "Competitive Programming", emoji: "" },
  { name: "Hackathons", emoji: "" },
  { name: "Open Source", emoji: "" },
  { name: "Web3", emoji: "" },
  { name: "Biotech", emoji: "" },
  { name: "Cybersecurity", emoji: "" },
  { name: "Automotive", emoji: "" },
  { name: "Design Systems", emoji: "" },
  { name: "Debating", emoji: "" },
];

export const SKILLS: string[] = [
  "Python", "C++", "Java", "JavaScript", "React", "Node.js", "Machine Learning",
  "Deep Learning", "Data Science", "UI/UX", "Figma", "Blender", "Unity", "Unreal Engine",
  "Video Editing", "Public Speaking", "Marketing", "Writing", "Research", "Backend",
  "Flutter", "Cloud/DevOps", "Music Production", "Illustration", "Japanese (JLPT)",
  "Rust", "Go", "TypeScript", "Docker", "Cybersecurity", "Web3", "IoT", "Bioinformatics", "PostgreSQL", "Tailwind CSS", "Solidity",
];

export const GOALS: { key: string; label: string; emoji: string }[] = [
  { key: "FRIENDS", label: "Friends", emoji: "" },
  { key: "STUDY", label: "Study partners", emoji: "" },
  { key: "HACKATHON", label: "Hackathon teammates", emoji: "" },
  { key: "PROJECT", label: "Project teammates", emoji: "" },
  { key: "CLUBS", label: "Club members", emoji: "" },
  { key: "EVENTS", label: "People to attend events with", emoji: "" },
  { key: "MENTOR", label: "Mentors", emoji: "" },
  { key: "TEACH", label: "People to teach", emoji: "" },
  { key: "CHAT", label: "Casual conversations", emoji: "" },
];

export const CONNECTION_REASONS = [
  "SHARED_INTEREST", "HACKATHON", "PROJECT", "STUDY", "EVENT", "HOBBY", "OTHER",
] as const;

export const REPORT_CATEGORIES = [
  "HARASSMENT", "SPAM", "SEXUAL_HARASSMENT", "INAPPROPRIATE", "HATE", "IMPERSONATION",
  "STALKING", "SCAM", "FAKE", "OTHER",
] as const;

/** Keyword → canonical tag name. Used by the rule-based intent parser and search. */
export const SYNONYMS: Record<string, string> = {
  anime: "Anime", manga: "Anime",
  game: "Game Development", games: "Game Development", gamedev: "Game Development", "game dev": "Game Development",
  gaming: "Gaming", valorant: "Gaming", esports: "Gaming",
  music: "Music", song: "Music", band: "Music",
  art: "Digital Art", artist: "Digital Art", drawing: "Digital Art", draw: "Digital Art",
  photo: "Photography", photography: "Photography", camera: "Photography",
  gym: "Fitness", fitness: "Fitness", running: "Fitness", run: "Fitness",
  car: "Cars", cars: "Cars", automotive: "Cars",
  ai: "AI", "artificial intelligence": "AI",
  robot: "Robotics", robotics: "Robotics",
  movie: "Movies", movies: "Movies", film: "Movies",
  book: "Books", books: "Books", reading: "Books",
  japanese: "Japanese Culture", japan: "Japanese Culture", jlpt: "Japanese Culture",
  startup: "Entrepreneurship", business: "Entrepreneurship",
  design: "Design", designer: "Design",
  badminton: "Sports", cricket: "Sports", football: "Sports", sports: "Sports",
  hackathon: "Hackathons", hackathons: "Hackathons",
  dsa: "Competitive Programming", leetcode: "Competitive Programming", "competitive programming": "Competitive Programming",
  coding: "Coding", code: "Coding", programming: "Coding",
  opensource: "Open Source", "open source": "Open Source", foss: "Open Source", linux: "Open Source",
  web3: "Web3", crypto: "Web3", blockchain: "Web3", ethereum: "Web3",
  biotech: "Biotech", bio: "Biotech", bioinformatics: "Biotech",
  security: "Cybersecurity", cybersecurity: "Cybersecurity", hacking: "Cybersecurity", ctf: "Cybersecurity",
  formula: "Automotive", racing: "Automotive",
  debate: "Debating", debating: "Debating", mun: "Debating",
};

export const SKILL_SYNONYMS: Record<string, string> = {
  python: "Python", "c++": "C++", cpp: "C++", java: "Java", javascript: "JavaScript", js: "JavaScript",
  react: "React", frontend: "React", "front-end": "React", node: "Node.js", "node.js": "Node.js",
  ml: "Machine Learning", "machine learning": "Machine Learning", "deep learning": "Deep Learning", dl: "Deep Learning",
  "data science": "Data Science", ui: "UI/UX", ux: "UI/UX", "ui/ux": "UI/UX", figma: "Figma",
  blender: "Blender", "3d": "Blender", unity: "Unity", unreal: "Unreal Engine",
  "video editing": "Video Editing", editing: "Video Editing", "public speaking": "Public Speaking",
  marketing: "Marketing", writing: "Writing", research: "Research", backend: "Backend", "back-end": "Backend",
  flutter: "Flutter", app: "Flutter", devops: "Cloud/DevOps", cloud: "Cloud/DevOps",
  "music production": "Music Production", illustration: "Illustration", illustrator: "Illustration",
  rust: "Rust", go: "Go", golang: "Go", typescript: "TypeScript", ts: "TypeScript",
  docker: "Docker", iot: "IoT", solidity: "Solidity", postgres: "PostgreSQL", postgresql: "PostgreSQL",
};

/** For a project domain, which skills does a complete team typically need? */
export const DOMAIN_NEEDS: Record<string, string[]> = {
  "Game Development": ["Unity", "Blender", "Illustration", "Music Production", "UI/UX"],
  AI: ["Machine Learning", "Python", "Backend", "React"],
  Hackathons: ["Backend", "React", "UI/UX", "Public Speaking"],
  Robotics: ["C++", "Python", "Research"],
  Entrepreneurship: ["Marketing", "Public Speaking", "UI/UX", "React"],
  Music: ["Music Production"],
  "Digital Art": ["Illustration", "Blender"],
  Photography: ["Video Editing"],
  Coding: ["Backend", "React"],
};

/** Words that indicate the user's goal */
export const GOAL_KEYWORDS: Record<string, string> = {
  hackathon: "HACKATHON", team: "HACKATHON", teammate: "HACKATHON", teammates: "HACKATHON",
  build: "PROJECT", project: "PROJECT", make: "PROJECT", create: "PROJECT", start: "PROJECT",
  study: "STUDY", exam: "STUDY", understand: "STUDY", learn: "STUDY", help: "STUDY",
  friend: "FRIENDS", friends: "FRIENDS",
  event: "EVENTS", attend: "EVENTS",
  mentor: "MENTOR", teach: "TEACH", practice: "STUDY", chat: "CHAT", talk: "CHAT",
};
