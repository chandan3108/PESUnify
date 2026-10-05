import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import { MatchCard } from "../components/MatchCard.js";
import {
  Sparkles,
  Flame,
  Users,
  Calendar,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Star,
  ExternalLink,
} from "lucide-react";

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<{
    matches: any[];
    teams: any[];
    events: any[];
    resources: any[];
    communities: any[];
    hackathon?: any;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = () => {
    api("/dashboard")
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-slate-500 font-medium">Loading your personalized campus feed...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
              {user?.campus} Campus • {user?.department} Sem {user?.semester}
            </span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> ID Verified
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-indigo-200 mt-2 leading-relaxed">
            Ready to find hackathon collaborators, share Operating Systems notes, or discover students who share your interests?
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/find"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 text-xs font-extrabold shadow-md flex items-center gap-2 transition-transform active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-slate-950" />
              <span>Find Your People (Intent Search)</span>
            </Link>

            <Link
              to="/hackathon"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 backdrop-blur-sm flex items-center gap-2 transition-all"
            >
              <Flame className="w-4 h-4 text-amber-400" />
              <span>Explore AI Hackathon 2026</span>
            </Link>
          </div>
        </div>

        {/* Ambient Decorative Shapes */}
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 bottom-0 w-60 h-60 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* SECTION 1: TEAMS LOOKING FOR YOUR SKILLS */}
      {data?.teams && data.teams.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
                <Flame className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">
                Teams Looking for Your Skills
              </h2>
            </div>
            <Link
              to="/hackathon"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View All Teams</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.teams.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{t.name}</h3>
                      <p className="text-xs text-slate-500 font-medium line-clamp-1">{t.project}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-200">
                      Team
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                    {t.description}
                  </p>

                  <div className="space-y-1 mb-3">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Needs your skillset in:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {t.needsMe.map((role: string) => (
                        <span
                          key={role}
                          className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200"
                        >
                          ✓ {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">
                    Led by {t.leader.name}
                  </span>
                  <Link
                    to={`/teams/${t.id}`}
                    className="font-bold text-indigo-600 hover:underline"
                  >
                    View Slots & Apply →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: PEOPLE YOU MIGHT GET ALONG WITH (MATCH CARDS) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                People You Might Connect With
              </h2>
              <p className="text-xs text-slate-500">
                Ranked by shared interests, skills, goals, and academic year.
              </p>
            </div>
          </div>
          <Link
            to="/people"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>Explore All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {data?.matches && data.matches.length > 0 ? (
            data.matches.map((m) => (
              <MatchCard
                key={m.user.id}
                user={m.user}
                score={m.score}
                reasons={m.reasons}
                requested={m.requested}
                onConnected={fetchDashboard}
              />
            ))
          ) : (
            <div className="col-span-full py-12 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-200">
              No new recommendations found. Try expanding your interests in settings!
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: UPCOMING EVENTS & ACADEMIC RESOURCES (2-COLUMN GRID) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Events */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-teal-100 text-teal-700">
                <Calendar className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">Upcoming Events for You</h2>
            </div>
            <Link to="/events" className="text-xs font-bold text-indigo-600 hover:underline">
              All Events →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data?.events && data.events.length > 0 ? (
              data.events.map((e) => (
                <div key={e.id} className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                  <div>
                    <Link
                      to={`/events/${e.id}`}
                      className="font-bold text-sm text-slate-800 hover:text-indigo-600 transition-colors"
                    >
                      {e.title}
                    </Link>
                    <div className="text-xs text-slate-500 mt-0.5">
                      📍 {e.location}
                    </div>
                    <div className="text-[11px] text-teal-700 font-semibold mt-1">
                      {new Date(e.startsAt).toLocaleDateString([], {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                  <Link
                    to={`/events/${e.id}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex-shrink-0"
                  >
                    View
                  </Link>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4">No events found</p>
            )}
          </div>
        </div>

        {/* New Academic Resources */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-violet-100 text-violet-700">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Academic Resources ({user?.department} Sem {user?.semester})
              </h2>
            </div>
            <Link to="/resources" className="text-xs font-bold text-indigo-600 hover:underline">
              Browse Library →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data?.resources && data.resources.length > 0 ? (
              data.resources.map((r) => (
                <div key={r.id} className="py-3 flex items-start justify-between gap-3 first:pt-0 last:pb-0">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 uppercase">
                        {r.kind}
                      </span>
                      <span className="text-xs font-bold text-slate-800">{r.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {r.subject} • {r.unit || "General"}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-600 flex-shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{r.avg || "5.0"}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 py-4">No resources yet</p>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 4: MY COMMUNITIES */}
      {data?.communities && data.communities.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">Your Communities</h2>
          <div className="flex flex-wrap gap-2.5">
            {data.communities.map((c) => (
              <Link
                key={c.id}
                to={`/c/${c.slug}`}
                className="flex items-center gap-2 px-3.5 py-2 bg-white rounded-xl border border-slate-200 hover:border-indigo-400 text-xs font-bold text-slate-800 shadow-sm hover:shadow transition-all"
              >
                <span className="text-base">{c.emoji}</span>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
