import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  ShieldAlert,
  AlertTriangle,
  UserX,
  MessageSquare,
  Check,
  Ban,
  Clock,
  Trash2,
  Users,
} from "lucide-react";

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<any | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [actionReason, setActionReason] = useState("");
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [actionType, setActionType] = useState<"STRIKE" | "RESTRICT" | "SUSPEND" | "BAN">("STRIKE");

  const loadAdminData = () => {
    setLoading(true);
    Promise.all([api("/admin/stats"), api("/admin/reports")])
      .then(([st, rep]) => {
        setStats(st);
        setReports(rep);
      })
      .catch((err) => {
        alert(err?.message || "Admin access required");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleApplyAction = async (targetUserId: string, reportId?: string, removePostId?: string) => {
    if (!actionReason.trim()) {
      alert("Please provide an administrative reason for this action.");
      return;
    }
    try {
      const res = await api("/admin/actions", {
        method: "POST",
        body: JSON.stringify({
          targetUserId,
          action: actionType,
          reason: actionReason.trim(),
          reportId,
          removePostId,
        }),
      });
      alert(`Enforcement applied: ${res.applied}. Strike count is now ${res.strikeCount}.`);
      setSelectedReport(null);
      setActionReason("");
      loadAdminData();
    } catch (err: any) {
      alert(err?.message || "Failed to execute moderation action");
    }
  };

  const handleDismiss = async (reportId: string) => {
    try {
      await api(`/admin/reports/${reportId}/dismiss`, { method: "POST" });
      loadAdminData();
    } catch (err: any) {
      alert(err?.message || "Failed to dismiss");
    }
  };

  if (loading || !stats) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading campus moderation dashboard...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-violet-100 text-violet-800">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Campus Safety & Moderation Console
            </h1>
            <p className="text-xs text-slate-500">
              Review flagged content, enforce community standards, and execute progressive disciplinary escalation.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-violet-100 text-violet-900 border border-violet-200">
          Staff Operator: {user?.name}
        </span>
      </div>

      {/* METRIC STATS TILES */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center">
          <div className="text-2xl font-black text-rose-600">{stats.openReports}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Open Reports</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center">
          <div className="text-2xl font-black text-slate-800">{stats.users}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Students</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center">
          <div className="text-2xl font-black text-amber-600">{stats.restricted}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Msg Restricted</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center">
          <div className="text-2xl font-black text-orange-600">{stats.suspended}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Suspended</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center">
          <div className="text-2xl font-black text-rose-950">{stats.banned}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Banned</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm text-center">
          <div className="text-2xl font-black text-indigo-600">{stats.spam}</div>
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">Spam Detected</div>
        </div>
      </div>

      {/* ESCALATION LADDER NOTICE (Feature #35) */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-lg border border-slate-800 space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
          Standard Escalation Protocol
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
            <div className="font-bold text-indigo-300">Strike 1: Formal Warning</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Account flag & guidance alert</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
            <div className="font-bold text-amber-300">Strike 2: 24h Message Ban</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Cannot message or send requests</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
            <div className="font-bold text-orange-300">Strike 3: 7-Day Suspension</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Account locked out from platform</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
            <div className="font-bold text-rose-400">Strike 4: Permanent Ban</div>
            <div className="text-[10px] text-slate-400 mt-0.5">SRN hash blocklisted permanently</div>
          </div>
        </div>
      </div>

      {/* LIVE REPORTS REVIEW QUEUE */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <h2 className="text-base font-bold text-slate-900">
              Pending Reports Review Queue ({reports.length})
            </h2>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            ✓ The report queue is clear! All campus interactions within guidelines.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reports.map((rp) => (
              <div key={rp.id} className="py-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-rose-100 text-rose-800">
                      {rp.category}
                    </span>
                    <span className="text-xs text-slate-500">
                      Reported by <strong>{rp.reporter.name}</strong> • {new Date(rp.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {rp.target && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-bold text-slate-800">Target: {rp.target.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {rp.target.strikeCount} strikes ({rp.target.status})
                      </span>
                    </div>
                  )}
                </div>

                {rp.details && (
                  <p className="text-xs text-slate-700 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
                    <strong>Report Note:</strong> {rp.details}
                  </p>
                )}

                {/* Evidence Context */}
                {rp.post && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Reported Post Content:</div>
                    <div className="font-bold text-slate-800 mt-1">{rp.post.title}</div>
                    <div className="text-slate-600 mt-0.5">{rp.post.body}</div>
                  </div>
                )}

                {rp.context && rp.context.length > 0 && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Recent Direct Messages:</div>
                    {rp.context.map((m: string, i: number) => (
                      <div key={i} className="text-slate-700 italic">"{m}"</div>
                    ))}
                  </div>
                )}

                {/* Operator Disciplinary Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="text-xs text-indigo-700 font-semibold">
                    Next Escalation Step: <strong>{rp.nextStep || "Warning"}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDismiss(rp.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs"
                    >
                      Dismiss
                    </button>
                    {rp.target && (
                      <button
                        onClick={() => setSelectedReport(rp)}
                        className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md shadow-rose-200"
                      >
                        Enforce Action
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ACTION DIALOG MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">
              Apply Discipline: {selectedReport.target.name}
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Enforcement Action</label>
                <select
                  value={actionType}
                  onChange={(e: any) => setActionType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold"
                >
                  <option value="STRIKE">Advance Strike (Auto-Ladder: {selectedReport.nextStep})</option>
                  <option value="RESTRICT">Force 24h Message Restriction</option>
                  <option value="SUSPEND">Force 7-Day Campus Suspension</option>
                  <option value="BAN">Immediate Permanent Ban</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1">Audit Log Reason</label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Repeated scam links posted to discord / student harassment"
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleApplyAction(
                      selectedReport.target.id,
                      selectedReport.id,
                      selectedReport.post?.id
                    )
                  }
                  className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md"
                >
                  Confirm & Apply Strike
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
