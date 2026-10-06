import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { MatchCard } from "../components/MatchCard.js";
import { Search, Users, Flame, BookOpen, Calendar, MessageSquare, MapPin } from "lucide-react";

export const GlobalSearch: React.FC = () => {
  const [params] = useSearchParams();
  const q = params.get("q") || "";

  const [results, setResults] = useState<{
    people: any[];
    teams: any[];
    communities: any[];
    events: any[];
    resources: any[];
    posts: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q.trim()) return;
    setLoading(true);
    api(`/search?q=${encodeURIComponent(q)}`)
      .then(setResults)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [q]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Search className="w-6 h-6 text-indigo-600" />
          <span>Search Results for "{q}"</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Universal campus search across students, teams, clubs, events, notes, and discussions.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Searching campus network...</div>
      ) : results ? (
        <div className="space-y-8">
          {/* People */}
          {results.people.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-600" />
                <span>Students ({results.people.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {results.people.map((p) => (
                  <MatchCard key={p.id} user={p} />
                ))}
              </div>
            </div>
          )}

          {/* Teams */}
          {results.teams.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Teams & Projects ({results.teams.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {results.teams.map((t) => (
                  <div key={t.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                    <Link to={`/teams/${t.id}`} className="font-bold text-sm text-slate-900 hover:text-indigo-600 block">
                      {t.name}
                    </Link>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{t.project}</p>
                    <div className="text-[11px] text-indigo-600 font-semibold mt-2">
                      Led by {t.leader.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Communities & Events */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {results.communities.length > 0 && (
              <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm space-y-3">
                <h3 className="font-bold text-sm text-slate-900">Communities ({results.communities.length})</h3>
                <div className="divide-y divide-slate-100">
                  {results.communities.map((c) => (
                    <div key={c.id} className="py-2 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{c.emoji}</span>
                        <Link to={`/c/${c.slug}`} className="font-bold text-slate-800 hover:text-indigo-600">
                          {c.name}
                        </Link>
                      </div>
                      <Link to={`/c/${c.slug}`} className="font-bold text-indigo-600">
                        View →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.events.length > 0 && (
              <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-sm space-y-3">
                <h3 className="font-bold text-sm text-slate-900">Events ({results.events.length})</h3>
                <div className="divide-y divide-slate-100">
                  {results.events.map((e) => (
                    <div key={e.id} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <Link to={`/events/${e.id}`} className="font-bold text-slate-800 hover:text-indigo-600">
                          {e.title}
                        </Link>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{e.location}</span>
                        </div>
                      </div>
                      <Link to={`/events/${e.id}`} className="font-bold text-indigo-600">
                        RSVP →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Academic Resources */}
          {results.resources.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-violet-600" />
                <span>Academic Resources ({results.resources.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {results.resources.map((r) => (
                  <div key={r.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 uppercase">
                      {r.kind}
                    </span>
                    <h4 className="font-bold text-xs text-slate-900 mt-1">{r.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">{r.subject}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="py-16 text-center text-xs text-slate-400">Type a query to search across the campus.</div>
      )}
    </div>
  );
};
