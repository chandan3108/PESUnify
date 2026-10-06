import React, { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { MatchCard } from "../components/MatchCard.js";
import {
  Sparkles,
  Search,
  Users,
  Flame,
  Calendar,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Target,
  MapPin,
  Check,
} from "lucide-react";

const SAMPLE_QUERIES = [
  "I want to build an AI game for a hackathon, I know Python and ML",
  "Need OS study partner for ISA exams",
  "Looking for Japanese practice partners",
  "Need UI/UX and React developer for hackathon project",
  "Anyone playing badminton this evening?",
];

export const FindYourPeople: React.FC = () => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{
    parsed: any;
    groups: Record<string, number>;
    people: any[];
    teams: any[];
    communities: any[];
    events: any[];
    resources: any[];
  } | null>(null);

  const handleSearch = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true);
    setQuery(text);

    try {
      const data = await api("/discover/find", {
        method: "POST",
        body: JSON.stringify({ query: text }),
      });
      setResults(data);
    } catch (err: any) {
      alert(err?.message || "Search failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3 pt-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-100 to-indigo-100 text-indigo-950 text-xs font-black shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Intent-Based Networking Engine</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Find Your People
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed max-w-xl mx-auto">
          Instead of scrolling through random follower feeds, simply state what you want to build, learn, play or achieve.
        </p>

        {/* Big Search Input */}
        <div className="pt-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSearch(query);
            }}
            className="relative flex items-center shadow-xl shadow-indigo-100 rounded-2xl overflow-hidden border-2 border-indigo-200 focus-within:border-indigo-600 transition-all bg-white"
          >
            <Search className="w-5 h-5 text-indigo-500 ml-4 flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. I want to build an AI game for a hackathon, I know Python and ML"
              className="w-full px-4 py-4 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="m-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-indigo-200 flex-shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? "Matching..." : "Discover"}</span>
            </button>
          </form>

          {/* Quick-Click Suggestions */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-3 text-xs">
            <span className="text-slate-400 font-semibold">Try sample intents:</span>
            {SAMPLE_QUERIES.map((sq, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSearch(sq)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 font-medium transition-colors text-[11px]"
              >
                "{sq.length > 36 ? sq.slice(0, 36) + "..." : sq}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RESULTS DISPLAY */}
      {results && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* 1. PARSED INTENT CARD */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  Semantic Intent Breakdown
                </span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                Engine: {results.parsed.source === "llm" ? "Gemini LLM" : "Deterministic Rule Engine"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Identified Goals & Domain
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {results.parsed.goals.map((g: string) => (
                    <span key={g} className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                      {g}
                    </span>
                  ))}
                  {results.parsed.domains.map((d: string) => (
                    <span key={d} className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-bold">
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700">
                <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1.5">
                  Skills You Have
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {results.parsed.have.length > 0 ? (
                    results.parsed.have.map((s: string) => (
                      <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>{s}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 italic">Auto-filled from profile</span>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-800/60 border border-slate-700">
                <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wider mb-1.5">
                  Complementary Skills Needed
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {results.parsed.need.map((s: string) => (
                    <span key={s} className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold">
                      + {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Group Counts */}
            {Object.keys(results.groups).length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">Campus pool breakdown:</span>
                {Object.entries(results.groups).map(([skill, count]) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700"
                  >
                    <Target className="w-3.5 h-3.5 text-indigo-400" />
                    <span>
                      {count} {skill} practitioners
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 2. MATCHED COLLABORATORS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                  <Users className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">
                  Recommended Potential Collaborators ({results.people.length})
                </h2>
              </div>
            </div>

            {results.people.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {results.people.map((p) => (
                  <MatchCard
                    key={p.user.id}
                    user={p.user}
                    score={p.fit}
                    reasons={p.reasons}
                  />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-200">
                No students found matching this combination. Try broadening your keywords.
              </div>
            )}
          </div>

          {/* 3. TEAMS & COMMUNITIES & EVENTS (3-COLUMN FAN-OUT) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Existing Teams */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Flame className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-slate-900 text-sm">Teams Needing You</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {results.teams.length > 0 ? (
                  results.teams.map((t) => (
                    <div key={t.id} className="py-2.5 space-y-1">
                      <Link to={`/teams/${t.id}`} className="font-bold text-xs text-slate-900 hover:text-indigo-600 block">
                        {t.name}
                      </Link>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{t.project}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {t.needsMe.map((n: string) => (
                          <span key={n} className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700">
                            Needs {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-4">No matching teams looking for these skills.</p>
                )}
              </div>
            </div>

            {/* Relevant Communities */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Users className="w-4 h-4 text-indigo-500" />
                <h3 className="font-bold text-slate-900 text-sm">Related Communities</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {results.communities.length > 0 ? (
                  results.communities.map((c) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{c.emoji}</span>
                        <div>
                          <Link to={`/c/${c.slug}`} className="font-bold text-xs text-slate-800 hover:text-indigo-600">
                            {c.name}
                          </Link>
                          <div className="text-[10px] text-slate-400">
                            {c._count?.members || 0} members
                          </div>
                        </div>
                      </div>
                      <Link to={`/c/${c.slug}`} className="text-[11px] font-bold text-indigo-600 hover:underline">
                        Join →
                      </Link>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-4">No related communities found.</p>
                )}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <Calendar className="w-4 h-4 text-teal-500" />
                <h3 className="font-bold text-slate-900 text-sm">Relevant Events</h3>
              </div>
              <div className="divide-y divide-slate-100">
                {results.events.length > 0 ? (
                  results.events.map((e) => (
                    <div key={e.id} className="py-2.5 space-y-1">
                      <Link to={`/events/${e.id}`} className="font-bold text-xs text-slate-900 hover:text-indigo-600 block">
                        {e.title}
                      </Link>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{e.location}</span>
                      </div>
                      <div className="text-[10px] text-teal-700 font-semibold">
                        {new Date(e.startsAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 py-4">No relevant events scheduled.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
