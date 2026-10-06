import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  Calendar,
  Building2,
  FileText,
  ExternalLink,
  Plus,
  X,
  MapPin,
  CheckCircle2,
  XCircle,
  Filter,
} from "lucide-react";

type AdminTab = "MODERATION" | "EVENTS" | "CLUBS";

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("MODERATION");

  // Moderation state
  const [stats, setStats] = useState<any | null>(null);
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionReason, setActionReason] = useState("");
  const [selectedReport, setSelectedReport] = useState<any | null>(null);
  const [actionType, setActionType] = useState<"STRIKE" | "RESTRICT" | "SUSPEND" | "BAN">("STRIKE");

  // Event approvals state
  const [events, setEvents] = useState<any[]>([]);
  const [eventStatus, setEventStatus] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [pendingEventCount, setPendingEventCount] = useState(0);
  const [rejectModalEvent, setRejectModalEvent] = useState<any | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [actionInProgress, setActionInProgress] = useState(false);

  // Clubs management state
  const [clubs, setClubs] = useState<any[]>([]);
  const [loadingClubs, setLoadingClubs] = useState(false);
  const [showCreateClubModal, setShowCreateClubModal] = useState(false);
  const [newClub, setNewClub] = useState({
    name: "",
    slug: "",
    tagline: "",
    description: "",
    category: "TECH",
    campus: "RR",
    accentColor: "#4f46e5",
    logoUrl: "",
    coverUrl: "",
  });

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

  const loadEvents = (status: "PENDING" | "APPROVED" | "REJECTED" = eventStatus) => {
    setLoadingEvents(true);
    api(`/admin/events?status=${status}`)
      .then((data) => {
        setEvents(data);
        if (status === "PENDING") {
          setPendingEventCount(data.length);
        }
      })
      .catch((err) => {
        console.error("Failed to load events", err);
      })
      .finally(() => setLoadingEvents(false));
  };

  const loadClubs = () => {
    setLoadingClubs(true);
    api("/clubs")
      .then((data) => setClubs(data))
      .catch((err) => console.error("Failed to load clubs", err))
      .finally(() => setLoadingClubs(false));
  };

  useEffect(() => {
    loadAdminData();
    // Preload pending events count
    api("/admin/events?status=PENDING")
      .then((data) => setPendingEventCount(data.length))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeTab === "EVENTS") {
      loadEvents(eventStatus);
    } else if (activeTab === "CLUBS") {
      loadClubs();
    }
  }, [activeTab, eventStatus]);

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

  const handleApproveEvent = async (eventId: string) => {
    setActionInProgress(true);
    try {
      await api(`/admin/events/${eventId}/approve`, { method: "POST" });
      alert("Event approved successfully! It is now published for students.");
      loadEvents(eventStatus);
      setPendingEventCount((prev) => Math.max(0, prev - 1));
    } catch (err: any) {
      alert(err?.message || "Failed to approve event");
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRejectEvent = async () => {
    if (!rejectModalEvent) return;
    if (!rejectNote.trim() || rejectNote.trim().length < 2) {
      alert("Please provide a constructive note explaining the rejection.");
      return;
    }
    setActionInProgress(true);
    try {
      await api(`/admin/events/${rejectModalEvent.id}/reject`, {
        method: "POST",
        body: JSON.stringify({ note: rejectNote.trim() }),
      });
      alert("Event submission rejected. The creator has been notified with your review note.");
      setRejectModalEvent(null);
      setRejectNote("");
      loadEvents(eventStatus);
      setPendingEventCount((prev) => Math.max(0, prev - 1));
    } catch (err: any) {
      alert(err?.message || "Failed to reject event");
    } finally {
      setActionInProgress(false);
    }
  };

  const handleCreateClub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClub.name.trim() || !newClub.slug.trim()) {
      alert("Club name and slug are required.");
      return;
    }
    try {
      await api("/admin/clubs", {
        method: "POST",
        body: JSON.stringify(newClub),
      });
      alert(`Official club "${newClub.name}" registered successfully!`);
      setShowCreateClubModal(false);
      setNewClub({
        name: "",
        slug: "",
        tagline: "",
        description: "",
        category: "TECH",
        campus: "RR",
        accentColor: "#4f46e5",
        logoUrl: "",
        coverUrl: "",
      });
      loadClubs();
    } catch (err: any) {
      alert(err?.message || "Failed to create club");
    }
  };

  if (loading || !stats) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading campus administration console...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Console Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-slate-900 text-white">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Campus Administration & Moderation Console
            </h1>
            <p className="text-xs text-slate-500">
              Review flagged content, inspect event permission proofs, and manage verified clubs.
            </p>
          </div>
        </div>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-800 border border-slate-200 self-start sm:self-auto">
          Staff Operator: {user?.name}
        </span>
      </div>

      {/* TABS NAVIGATION */}
      <div className="flex border-b border-slate-200 gap-2">
        <button
          onClick={() => setActiveTab("MODERATION")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === "MODERATION"
              ? "border-slate-900 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Safety & Disciplinary</span>
          {stats.openReports > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-rose-100 text-rose-800 font-bold border border-rose-200">
              {stats.openReports}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("EVENTS")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === "EVENTS"
              ? "border-slate-900 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Event Approvals</span>
          {pendingEventCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold border border-amber-200">
              {pendingEventCount} pending
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab("CLUBS")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeTab === "CLUBS"
              ? "border-slate-900 text-slate-900"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Verified Clubs</span>
        </button>
      </div>

      {/* ===================== TAB 1: MODERATION ===================== */}
      {activeTab === "MODERATION" && (
        <div className="space-y-8 animate-in fade-in duration-200">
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

          {/* ESCALATION LADDER NOTICE */}
          <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-lg border border-slate-800 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Standard Disciplinary Escalation Protocol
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
                The report queue is clear. All campus interactions are within guidelines.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {reports.map((rp) => (
                  <div key={rp.id} className="py-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200">
                          {rp.category}
                        </span>
                        <span className="text-xs text-slate-500">
                          Reported by <strong>{rp.reporter.name}</strong> on {new Date(rp.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {rp.target && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-bold text-slate-800">Target: {rp.target.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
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
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs border border-slate-200"
                        >
                          Dismiss
                        </button>
                        {rp.target && (
                          <button
                            onClick={() => setSelectedReport(rp)}
                            className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm"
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
        </div>
      )}

      {/* ===================== TAB 2: EVENT APPROVALS ===================== */}
      {activeTab === "EVENTS" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Status Filters */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-bold flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Filter by:
              </span>
              <div className="flex gap-1.5">
                {(["PENDING", "APPROVED", "REJECTED"] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setEventStatus(st)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      eventStatus === st
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {st === "PENDING" && "Pending Review"}
                    {st === "APPROVED" && "Approved"}
                    {st === "REJECTED" && "Rejected"}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => loadEvents(eventStatus)}
              className="text-xs text-slate-500 hover:text-slate-800 font-bold"
            >
              Refresh Queue
            </button>
          </div>

          {loadingEvents ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading events queue...</div>
          ) : events.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8">
              <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No {eventStatus.toLowerCase()} event submissions</p>
              <p className="text-xs text-slate-400 mt-1">
                {eventStatus === "PENDING"
                  ? "All club and student event proposals have been reviewed."
                  : `No events in ${eventStatus.toLowerCase()} state.`}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((e) => (
                <div
                  key={e.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4"
                >
                  {/* Event Meta Header */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                          {e.kind}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                            e.status === "PENDING"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : e.status === "APPROVED"
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-rose-50 text-rose-800 border-rose-200"
                          }`}
                        >
                          {e.status}
                        </span>
                        {e.club && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200">
                            Club: {e.club.name}
                          </span>
                        )}
                        {e.hostCommunity && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-violet-50 text-violet-800 border border-violet-200">
                            Community: {e.hostCommunity.name}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">{e.title}</h3>
                    </div>

                    {e.creator && (
                      <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-2xl border border-slate-200/80">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-white"
                          style={{ backgroundColor: e.creator.avatarColor || "#6366f1" }}
                        >
                          {e.creator.name.charAt(0)}
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-slate-800">{e.creator.name}</div>
                          <div className="text-[10px] text-slate-400">
                            {e.creator.department} • Sem {e.creator.semester}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Schedule & Location */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {new Date(e.startsAt).toLocaleDateString([], {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}{" "}
                        at{" "}
                        {new Date(e.startsAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{e.location || "PES University Campus"}</span>
                    </div>

                    {e.registrationMode && e.registrationMode !== "NONE" && (
                      <div className="text-slate-500">
                        Registration: <strong>{e.registrationMode}</strong>
                        {e.registrationUrl && (
                          <a
                            href={e.registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-1.5 text-indigo-600 underline font-bold inline-flex items-center gap-0.5"
                          >
                            <span>Link</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-700 leading-relaxed">{e.description}</p>

                  {/* Proof Documents Section */}
                  {e.proofUrls && e.proofUrls.length > 0 && (
                    <div className="p-3 bg-amber-50/50 rounded-2xl border border-amber-200/80 space-y-2">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-700" />
                        <span>Official Permission & Booking Verification Proof ({e.proofUrls.length})</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {e.proofUrls.map((url: string, idx: number) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-xs font-bold text-slate-800 border border-slate-200 hover:border-slate-400 shadow-sm transition-all"
                          >
                            <FileText className="w-3.5 h-3.5 text-slate-500" />
                            <span>Proof Document #{idx + 1}</span>
                            <ExternalLink className="w-3 h-3 text-slate-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Rejection Note (if previously rejected) */}
                  {e.reviewNote && (
                    <div className="p-3 bg-rose-50 rounded-2xl border border-rose-200 text-xs text-rose-900">
                      <strong>Rejection Note:</strong> {e.reviewNote}
                    </div>
                  )}

                  {/* Action Buttons for Pending */}
                  {e.status === "PENDING" && (
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          setRejectModalEvent(e);
                          setRejectNote("");
                        }}
                        disabled={actionInProgress}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject Submission</span>
                      </button>

                      <button
                        onClick={() => handleApproveEvent(e.id)}
                        disabled={actionInProgress}
                        className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve & Publish Event</span>
                      </button>
                    </div>
                  )}

                  {e.status === "APPROVED" && (
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-500">
                      <span className="flex items-center gap-1 text-emerald-700 font-bold">
                        <CheckCircle2 className="w-4 h-4" /> Published to campus events
                      </span>
                      <Link
                        to={`/events/${e.id}`}
                        className="font-bold text-indigo-600 hover:underline flex items-center gap-1"
                      >
                        <span>View Public Page</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== TAB 3: CLUBS MANAGEMENT ===================== */}
      {activeTab === "CLUBS" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Verified Campus Clubs</h2>
              <p className="text-xs text-slate-500">
                Official student organizations registered under student affairs.
              </p>
            </div>
            <button
              onClick={() => setShowCreateClubModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Register New Club</span>
            </button>
          </div>

          {loadingClubs ? (
            <div className="py-20 text-center text-xs text-slate-400">Loading clubs registry...</div>
          ) : clubs.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No clubs registered</p>
              <p className="text-xs text-slate-400 mt-1">Register the first verified campus club above.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clubs.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white text-sm"
                          style={{ backgroundColor: c.accentColor || "#6366f1" }}
                        >
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">{c.name}</h3>
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                              <Check className="w-2.5 h-2.5" />
                              <span>Verified</span>
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium">{c.tagline}</p>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{c.description}</p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                        {c.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold">
                        {c.campus} Campus
                      </span>
                      <span>{c.memberCount} members</span>
                      {c.recruiting && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                          Recruiting
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">/clubs/{c.slug}</span>
                    <Link
                      to={`/clubs/${c.slug}`}
                      className="font-bold text-indigo-600 hover:underline flex items-center gap-1"
                    >
                      <span>View Club Portal</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== MODAL: REJECT EVENT WITH REASON ===================== */}
      {rejectModalEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">Reject Event Submission</h3>
              <button
                onClick={() => setRejectModalEvent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Provide feedback for <strong>{rejectModalEvent.title}</strong>. This review note will be sent directly to the organizer so they can update and resubmit.
            </p>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Rejection Reason & Guidance</label>
              <textarea
                rows={4}
                required
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="e.g. Venue booking permission letter is missing faculty advisor signature. Please upload an updated letter."
                className="w-full p-3 rounded-2xl border border-slate-200 text-xs text-slate-800 outline-none focus:border-slate-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalEvent(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectEvent}
                disabled={actionInProgress}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== MODAL: REGISTER NEW CLUB ===================== */}
      {showCreateClubModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base">Register Verified Campus Club</h3>
              <button
                onClick={() => setShowCreateClubModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateClub} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Club Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Robotics & Automation Club"
                  value={newClub.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
                    setNewClub({ ...newClub, name, slug: newClub.slug ? newClub.slug : slug });
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">URL Identifier (Slug)</label>
                <input
                  type="text"
                  required
                  pattern="^[a-z0-9-]+$"
                  placeholder="e.g. robotics-club"
                  value={newClub.slug}
                  onChange={(e) => setNewClub({ ...newClub, slug: e.target.value.toLowerCase() })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newClub.category}
                    onChange={(e) => setNewClub({ ...newClub, category: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold"
                  >
                    <option value="TECH">TECH</option>
                    <option value="CULTURAL">CULTURAL</option>
                    <option value="SPORTS">SPORTS</option>
                    <option value="SOCIAL">SOCIAL</option>
                    <option value="LITERARY">LITERARY</option>
                    <option value="ENTREPRENEURSHIP">ENTREPRENEURSHIP</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Campus</label>
                  <select
                    value={newClub.campus}
                    onChange={(e) => setNewClub({ ...newClub, campus: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white font-bold"
                  >
                    <option value="RR">RR Campus</option>
                    <option value="EC">EC Campus</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Tagline</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Building autonomous robots and competing nationally"
                  value={newClub.tagline}
                  onChange={(e) => setNewClub({ ...newClub, tagline: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Detailed description of the club's activities, history, and goals."
                  value={newClub.description}
                  onChange={(e) => setNewClub({ ...newClub, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Accent Theme Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={newClub.accentColor}
                      onChange={(e) => setNewClub({ ...newClub, accentColor: e.target.value })}
                      className="w-9 h-9 rounded-xl border border-slate-200 cursor-pointer p-0.5"
                    />
                    <span className="font-mono text-slate-500">{newClub.accentColor}</span>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Logo URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={newClub.logoUrl}
                    onChange={(e) => setNewClub({ ...newClub, logoUrl: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateClubModal(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-md"
                >
                  Register Club
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== MODAL: ACTION DIALOG ===================== */}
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
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-bold"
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
