import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  Flame,
  Users,
  Plus,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
} from "lucide-react";

export const HackathonHub: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [hub, setHub] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateTeam, setShowCreateTeam] = useState(false);

  // New Team Form State
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [description, setDescription] = useState("");
  const [slots, setSlots] = useState<Array<{ role: string; skills: string[]; needed: number }>>([
    { role: "Frontend Developer", skills: ["React", "UI/UX"], needed: 1 },
    { role: "Backend Architect", skills: ["Node.js", "Python"], needed: 1 },
  ]);

  const loadHub = () => {
    setLoading(true);
    // Find the hackathon event id from events list
    api("/events").then((events: any[]) => {
      const hackEvent = events.find((e) => e.isHackathon) || events[0];
      if (hackEvent) {
        api(`/hackathons/${hackEvent.id}/hub`)
          .then(setHub)
          .catch(() => {})
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });
  };

  useEffect(() => {
    loadHub();
  }, []);

  const handleAddSlot = () => {
    setSlots([...slots, { role: "ML Engineer", skills: ["Machine Learning", "Python"], needed: 1 }]);
  };

  const handleCreateTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api("/teams", {
        method: "POST",
        body: JSON.stringify({
          name: teamName,
          project: projectTitle,
          description,
          tags: ["AI", "Hackathons"],
          eventId: hub.event.id,
          slots,
        }),
      });
      setShowCreateTeam(false);
      navigate(`/teams/${res.id}`);
    } catch (err: any) {
      alert(err?.message || "Failed to create team");
    }
  };

  if (loading || !hub) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading Hackathon Hub...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hackathon Hero Banner */}
      <div className="bg-gradient-to-r from-violet-950 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Campus Hackathon</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {hub.event.title}
          </h1>
          <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
            {hub.event.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>{new Date(hub.event.startsAt).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })}</span>
            </span>
            <span>•</span>
            <span>📍 {hub.event.location}</span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">{hub.participants} students registered</span>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => setShowCreateTeam(true)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create Hackathon Team</span>
            </button>

            {hub.myTeam && (
              <Link
                to={`/teams/${hub.myTeam.id}`}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-2"
              >
                <span>My Team: {hub.myTeam.name} →</span>
              </Link>
            )}
          </div>
        </div>

        {/* Ambient Glow */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* TEAMS DIRECTORY */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Hackathon Teams ({hub.teams.length})
              </h2>
              <p className="text-xs text-slate-500">
                Teams forming right now with open complementary skill slots.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hub.teams.map((t: any) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{t.name}</h3>
                    <p className="text-xs font-semibold text-slate-500 line-clamp-1">{t.project}</p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {t.members.length} member{t.members.length > 1 ? "s" : ""}
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                  {t.description}
                </p>

                {/* Role Slots Breakdown */}
                <div className="space-y-2 mb-4">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Role Slots Needed
                  </div>
                  <div className="space-y-1.5">
                    {t.slots.map((s: any) => {
                      const isFull = s.filled >= s.needed;
                      return (
                        <div
                          key={s.id}
                          className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                        >
                          <span className="font-semibold text-slate-800">{s.role}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isFull
                                ? "bg-slate-200 text-slate-600"
                                : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            }`}
                          >
                            {isFull ? "Filled (1/1)" : `Open (${s.filled}/${s.needed})`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">Led by {t.leader.name}</span>
                <Link
                  to={`/teams/${t.id}`}
                  className="font-bold text-indigo-600 hover:text-indigo-800"
                >
                  Inspect Team & Apply →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LOOKING FOR TEAMMATES DIRECTORY */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-100 text-teal-700">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Students Looking for Teams ({hub.lookingForTeam.length})
            </h2>
            <p className="text-xs text-slate-500">
              Browse students with free capacity to invite into your project.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {hub.lookingForTeam.map((st: any) => (
            <div
              key={st.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm flex items-start gap-3"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                style={{ backgroundColor: st.avatarColor || "#6366f1" }}
              >
                {st.name[0]}
              </div>
              <div className="min-w-0 flex-1">
                <Link to={`/u/${st.id}`} className="font-bold text-xs text-slate-900 hover:text-indigo-600 truncate block">
                  {st.name}
                </Link>
                <div className="text-[10px] text-slate-400">
                  {st.department} Sem {st.semester}
                </div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {st.skills.slice(0, 2).map((sk: any) => (
                    <span key={sk.name} className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium">
                      {sk.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CREATE TEAM MODAL */}
      {showCreateTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Create Hackathon Team</h3>
                <p className="text-xs text-slate-500">Define your project and specify the roles needed.</p>
              </div>
              <button onClick={() => setShowCreateTeam(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateTeamSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PixelMind"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Accessible Voice Agent for Campus Navigation"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What are you building and what is your tech vision?"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Roles needed builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Role Slots Needed
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    + Add Slot
                  </button>
                </div>

                {slots.map((s, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={s.role}
                      onChange={(e) => {
                        const copy = [...slots];
                        copy[idx].role = e.target.value;
                        setSlots(copy);
                      }}
                      className="text-xs font-bold p-1.5 rounded border border-slate-200 bg-white"
                    />
                    <span className="text-[11px] text-slate-400">1 seat</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateTeam(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-200"
                >
                  Launch Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
