import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Users,
  Plus,
  Check,
  ArrowRight,
  Shield,
  Lock,
  Layers,
  Sparkles,
  Clock,
  X,
  Sprout,
  Flame,
  Star,
} from "lucide-react";

export const Communities: React.FC = () => {
  const [communities, setCommunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Join Request Modal
  const [requestCommunity, setRequestCommunity] = useState<any | null>(null);
  const [answer, setAnswer] = useState("");
  const [level, setLevel] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  const loadData = () => {
    setLoading(true);
    api<any[]>("/communities")
      .then((data) => setCommunities(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSendJoinRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestCommunity) return;
    setSubmitting(true);
    try {
      await api(`/communities/${requestCommunity.id}/join-requests`, {
        method: "POST",
        body: JSON.stringify({ answer, level }),
      });
      alert("Join request submitted! The community moderators will review it.");
      setRequestCommunity(null);
      setAnswer("");
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to submit join request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeave = async (id: string) => {
    if (!window.confirm("Leave this community?")) return;
    try {
      await api(`/communities/${id}/leave`, { method: "POST" });
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to leave community");
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <Layers className="w-3.5 h-3.5" />
            <span>Student-Run Interest Spaces</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Campus Interest Communities
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Join vetted squads organized around game development, AI, indie filmmaking, and anime. Gated by moderator approvals to preserve authentic discussion.
          </p>
        </div>

        <Link
          to="/communities/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Start a Community</span>
        </Link>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading communities...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {communities.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Visual Cover Header */}
                <div
                  className="h-28 w-full relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${c.accentColor || "#6366f1"} 0%, #0f172a 100%)`,
                  }}
                >
                  {c.coverUrl && (
                    <img
                      src={c.coverUrl}
                      alt={c.name}
                      className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-300"
                    />
                  )}

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {c.visibility !== "PUBLIC" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold">
                        <Lock className="w-2.5 h-2.5" />
                        {c.visibility}
                      </span>
                    )}
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/c/${c.slug}`}
                        className="font-extrabold text-base text-slate-900 hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {c.name}
                      </Link>
                      <div className="text-xs text-slate-400 font-semibold mt-0.5 flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{c._count?.members || 1} members</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {c.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(c.tags || []).map((t: string) => (
                      <span
                        key={t}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="p-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                {c.joined ? (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[11px]">
                      <Check className="w-3 h-3 text-emerald-600" />
                      Member
                    </span>
                    <button
                      onClick={() => handleLeave(c.id)}
                      className="text-[11px] text-slate-400 hover:text-rose-600 transition-colors"
                    >
                      Leave
                    </button>
                  </div>
                ) : c.joinRequestStatus === "PENDING" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[11px]">
                    <Clock className="w-3 h-3 text-amber-600" />
                    Request Pending
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setRequestCommunity(c);
                      setAnswer("");
                      setLevel(1);
                    }}
                    className="px-3.5 py-1.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200 transition-all text-xs"
                  >
                    Request to Join
                  </button>
                )}

                <Link
                  to={`/c/${c.slug}`}
                  className="font-extrabold text-indigo-600 hover:underline inline-flex items-center gap-1"
                >
                  <span>Enter</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Join Request Modal (Approval Gated) */}
      {requestCommunity && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Join {requestCommunity.name}
                </h3>
                <p className="text-[11px] text-slate-500">Subject to moderator approval</p>
              </div>
              <button
                onClick={() => setRequestCommunity(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendJoinRequest} className="space-y-4">
              {/* Engagement Level Selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Your Engagement Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { lvl: 1, label: "Curious", icon: Sprout, desc: "Exploring" },
                    { lvl: 2, label: "Active", icon: Flame, desc: "Regular" },
                    { lvl: 3, label: "Devoted", icon: Star, desc: "Deeply involved" },
                  ].map((item) => (
                    <button
                      type="button"
                      key={item.lvl}
                      onClick={() => setLevel(item.lvl)}
                      className={`p-2.5 rounded-2xl border text-center transition-all ${
                        level === item.lvl
                          ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <item.icon className="w-4 h-4 mx-auto mb-1 text-indigo-600" />
                      <div className="font-extrabold text-xs">{item.label}</div>
                      <div className="text-[10px] text-slate-400">{item.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Join Question / Message */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {requestCommunity.joinQuestion || "Why would you like to join this squad?"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Share your interests, tools, or relevant experience..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestCommunity(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-md shadow-indigo-200 disabled:opacity-50"
                >
                  {submitting ? "Sending..." : "Submit Join Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
