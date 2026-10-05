import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  Users,
  Flame,
  MessageSquare,
  Sparkles,
  Check,
  X,
  UserPlus,
  ShieldCheck,
  Clock,
  ArrowRight,
} from "lucide-react";

export const TeamDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<any | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestingSlotId, setRequestingSlotId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const loadTeam = () => {
    if (!id) return;
    setLoading(true);
    api(`/teams/${id}`)
      .then((res) => {
        setData(res);
        if (res.isLeader) {
          api(`/teams/${id}/suggestions`).then(setSuggestions);
        }
      })
      .catch((err) => {
        alert(err?.message || "Team not found");
        navigate("/hackathon");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTeam();
  }, [id]);

  const handleApply = async (slotId: string) => {
    try {
      await api(`/teams/${id}/requests`, {
        method: "POST",
        body: JSON.stringify({ slotId, note: note.trim() || undefined }),
      });
      alert("Application sent to team leader!");
      setRequestingSlotId(null);
      loadTeam();
    } catch (err: any) {
      alert(err?.message || "Failed to apply");
    }
  };

  const handleDecideRequest = async (requestId: string, accept: boolean) => {
    try {
      await api(`/team-requests/${requestId}/${accept ? "accept" : "reject"}`, {
        method: "POST",
      });
      loadTeam();
    } catch (err: any) {
      alert(err?.message || "Failed to process request");
    }
  };

  const handleInvite = async (userId: string, slotId: string) => {
    try {
      await api(`/teams/${id}/invite`, {
        method: "POST",
        body: JSON.stringify({ userId, slotId }),
      });
      alert("Invite sent!");
      loadTeam();
    } catch (err: any) {
      alert(err?.message || "Failed to invite");
    }
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading team...</div>;
  }

  const { team, isLeader, isMember, chatRoomId, requests, myRequest } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Team Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase">
                {team.event ? team.event.title : "Campus Project"}
              </span>
              {isMember && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {isLeader ? "Team Leader" : "Team Member"}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{team.name}</h1>
            <p className="text-sm font-semibold text-slate-600 mt-1">{team.project}</p>
          </div>

          {/* Chat Button */}
          {isMember && chatRoomId && (
            <Link
              to={`/chat/${chatRoomId}`}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 flex items-center gap-2 flex-shrink-0"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Open Team Discussion</span>
            </Link>
          )}
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          {team.description}
        </p>

        {/* Existing Members Chips */}
        <div className="pt-2">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Current Members ({team.members.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {team.members.map((m: any) => (
              <Link
                key={m.id}
                to={`/u/${m.id}`}
                className="flex items-center gap-2 p-2 pr-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-800"
              >
                <div
                  className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-[10px]"
                  style={{ backgroundColor: m.avatarColor || "#6366f1" }}
                >
                  {m.name[0]}
                </div>
                <span>{m.name}</span>
                {m.id === team.leader.id && (
                  <span className="text-[9px] text-indigo-600 font-extrabold">(Leader)</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ROLE SLOTS BREAKDOWN */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-slate-900">Project Role Slots</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {team.slots.map((s: any) => {
            const isFull = s.filled >= s.needed;
            return (
              <div
                key={s.id}
                className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900">{s.role}</h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isFull
                          ? "bg-slate-200 text-slate-700"
                          : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      }`}
                    >
                      {isFull ? "Filled" : `Open (${s.filled}/${s.needed})`}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-2">
                    {s.skills.map((sk: string) => (
                      <span
                        key={sk}
                        className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                {!isMember && !isFull && (
                  <div className="pt-2 border-t border-slate-200/60">
                    {myRequest ? (
                      <span className="text-xs text-amber-600 font-bold">
                        Application Pending Review
                      </span>
                    ) : requestingSlotId === s.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={2}
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="Why are you a good fit for this role?"
                          className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setRequestingSlotId(null)}
                            className="px-3 py-1 text-xs text-slate-500"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleApply(s.id)}
                            className="px-4 py-1 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                          >
                            Submit
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setRequestingSlotId(s.id)}
                        className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm"
                      >
                        Request to Fill this Role
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* PENDING JOIN REQUESTS QUEUE (LEADER VIEW) */}
      {isLeader && requests.length > 0 && (
        <div className="bg-amber-50/60 rounded-3xl border border-amber-200 p-6 space-y-3">
          <h2 className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-700" />
            <span>Incoming Applications to Join Your Team ({requests.length})</span>
          </h2>
          <div className="divide-y divide-amber-200/60 text-xs">
            {requests.map((r: any) => (
              <div key={r.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: r.user.avatarColor || "#6366f1" }}
                  >
                    {r.user.name[0]}
                  </div>
                  <div>
                    <Link to={`/u/${r.user.id}`} className="font-bold text-slate-900 hover:underline">
                      {r.user.name}
                    </Link>
                    <span className="text-slate-500 ml-1">wants role: <strong>{r.role}</strong></span>
                    {r.note && <p className="text-slate-600 mt-1 italic font-normal">"{r.note}"</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDecideRequest(r.id, true)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold flex items-center gap-1 shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" /> Accept
                  </button>
                  <button
                    onClick={() => handleDecideRequest(r.id, false)}
                    className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-700 font-semibold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI COMPLEMENTARY TEAMMATE SUGGESTIONS (LEADER VIEW - Feature #30) */}
      {isLeader && suggestions.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-base font-extrabold text-white">
                AI Teammate Suggestions for Open Slots
              </h2>
              <p className="text-xs text-indigo-200">
                Ranked by complementary skills (missing from team) + shared hackathon intent.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {suggestions.map((slotGroup) => (
              <div key={slotGroup.slotId} className="space-y-2">
                <div className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  For Role: {slotGroup.role}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {slotGroup.suggestions.map((sug: any) => (
                    <div
                      key={sug.user.id}
                      className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="flex items-start gap-2.5">
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: sug.user.avatarColor || "#6366f1" }}
                        >
                          {sug.user.name[0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <Link to={`/u/${sug.user.id}`} className="font-bold text-white hover:underline">
                              {sug.user.name}
                            </Link>
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">
                              {sug.fit}% fit
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-300 mt-1">
                            {sug.reasons[0] || "Complementary skills"}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleInvite(sug.user.id, slotGroup.slotId)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex-shrink-0 text-xs shadow-sm"
                      >
                        Invite
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
