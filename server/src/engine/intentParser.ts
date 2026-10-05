// "Find Your People" intent parser — rule-based by default, optional Gemini with safe fallback.
import { z } from "zod";
import { DOMAIN_NEEDS, GOAL_KEYWORDS, INTERESTS, SKILLS, SKILL_SYNONYMS, SYNONYMS } from "../taxonomy.js";

export const SUBJECTS: Record<string, string> = {
  "operating systems": "Operating Systems", os: "Operating Systems",
  dbms: "Database Management Systems", database: "Database Management Systems", sql: "Database Management Systems",
  dsa: "Data Structures", "data structures": "Data Structures", algorithms: "Data Structures",
  "computer networks": "Computer Networks", cn: "Computer Networks", networks: "Computer Networks",
  "machine learning": "Machine Learning", maths: "Linear Algebra", math: "Linear Algebra", "linear algebra": "Linear Algebra",
};

export const ParsedIntent = z.object({
  goals: z.array(z.string()),
  domains: z.array(z.string()), // interest tags
  have: z.array(z.string()), // skills the user already has
  need: z.array(z.string()), // skills the user is looking for
  subjects: z.array(z.string()),
  keywords: z.array(z.string()),
  source: z.enum(["rules", "llm"]).default("rules"),
});
export type ParsedIntent = z.infer<typeof ParsedIntent>;

const uniq = <T,>(xs: T[]) => [...new Set(xs)];

function findTerms(text: string, dict: Record<string, string>): string[] {
  const found: string[] = [];
  // longest phrases first so "machine learning" wins over "learning"
  const keys = Object.keys(dict).sort((a, b) => b.length - a.length);
  let t = ` ${text} `;
  for (const k of keys) {
    const re = new RegExp(`(?<![a-z0-9+])${k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}(?![a-z0-9+])`, "i");
    if (re.test(t)) {
      found.push(dict[k]);
      t = t.replace(re, " ");
    }
  }
  return uniq(found);
}

const HAVE_RE = /\b(?:i know|i'm good at|im good at|i am good at|i can do|i can|my skills? (?:are|is)|i have experience (?:in|with)|i do|i'm into coding in)\s+([^.;!?]*?)(?=\s+(?:but|and (?:i )?need|need|looking|want)\b|[.;!?]|$)/gi;
const NEED_RE = /\b(?:need|needs|looking for|want|find|searching for|require)\s+([^.;!?]*)/gi;

export function parseIntentRules(query: string): ParsedIntent {
  const text = query.toLowerCase();

  const haveSegments = [...text.matchAll(HAVE_RE)].map((m) => m[1]);
  const needSegments = [...text.matchAll(NEED_RE)].map((m) => m[1]);
  const have = uniq(haveSegments.flatMap((s) => findTerms(s, SKILL_SYNONYMS)));
  const explicitNeed = uniq(needSegments.flatMap((s) => findTerms(s, SKILL_SYNONYMS))).filter((s) => !have.includes(s));
  const allSkills = findTerms(text, SKILL_SYNONYMS);

  const domains = findTerms(text, SYNONYMS);
  // Skill mentions like "ML" also imply the AI domain
  if (allSkills.some((s) => ["Machine Learning", "Deep Learning", "Data Science"].includes(s)) && !domains.includes("AI")) domains.push("AI");

  const goals = uniq(findTerms(text, GOAL_KEYWORDS));
  const subjects = findTerms(text, SUBJECTS);

  // Infer what a complete team needs for the stated domains.
  const inferred = domains.flatMap((d) => DOMAIN_NEEDS[d] ?? []);
  let need = uniq([...explicitNeed, ...inferred]).filter((s) => !have.includes(s));
  // Skills mentioned without "I know" context count as needed
  for (const s of allSkills) if (!have.includes(s) && !need.includes(s)) need.unshift(s);
  if (goals.includes("STUDY") && need.length === 0 && subjects.length === 0) need = [];

  const keywords = uniq([...domains, ...have, ...need, ...subjects]);
  return { goals: goals.length ? goals : ["FRIENDS"], domains, have, need: need.slice(0, 8), subjects, keywords, source: "rules" };
}

async function parseIntentLLM(query: string): Promise<ParsedIntent | null> {
  const key = process.env.GEMINI_API_KEY;
  if (process.env.USE_LLM !== "true" || !key) return null;
  const prompt = `Extract a student's networking intent as JSON with keys goals, domains, have, need, subjects, keywords.
goals ⊂ [FRIENDS, STUDY, HACKATHON, PROJECT, CLUBS, EVENTS, MENTOR, TEACH, CHAT].
domains ⊂ ${JSON.stringify(INTERESTS.map((i) => i.name))}.
have/need ⊂ ${JSON.stringify(SKILLS)} (need = complementary skills they lack for their goal).
subjects = academic subjects mentioned. Query: """${query}"""`;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      },
    );
    clearTimeout(timer);
    if (!res.ok) return null;
    const data: any = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return ParsedIntent.parse({ ...JSON.parse(text), source: "llm" });
  } catch {
    return null;
  }
}

export async function parseIntent(query: string): Promise<ParsedIntent> {
  return (await parseIntentLLM(query)) ?? parseIntentRules(query);
}
