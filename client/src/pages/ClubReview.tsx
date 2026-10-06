import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Video,
  Clock,
  ExternalLink,
  Layers,
  ArrowLeft,
  X,
  Calendar,
  Sparkles,
  User,
  Check,
} from "lucide-react";

export const ClubReview: React.FC = () => {
  const { slug, id } = useParams<{ slug: string; id: string }>();
  const navigate = useNavigate();

  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Interview scheduling modal
  const [schedulingApp, setSchedulingApp] = useState<any | null>(null);
  const [interviewDate, setInterviewDate] = useState("");
  const [durationMin, setDurationMin] = useState(15);
  const [meetingUrl, setMeetingUrl] = useState("");
  const [interviewNotes, setInterviewNotes] = useState("");
  const [scheduling, setScheduling] = useState(false);

  const loadApplications = () => {
    if (!id) return;
    setLoading(true);
    api<any[]>(`/drives/${id}/applications`)
      .then((data) => setApplications(data || []))
      .catch((err) => {
        alert(err?.message || "Failed to load applications");
        navigate(`/clubs/${slug}`);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApplications();
  }, [id]);

  const updateStatus = async (appId: string, status: string, reviewerNote?: string) => {
    try {
      await api(`/applications/${appId}/status`, {
        method: "POST",
        body: JSON.stringify({ status, reviewerNote }),
      });
      loadApplications();
    } catch (err: any) {
      alert(err?.message || "Failed to update status");
    }
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedulingApp) return;
    setScheduling(true);
    try {
      await api(`/applications/${schedulingApp.id}/interview`, {
        method: "POST",
        body: JSON.stringify({
          startsAt: interviewDate,
          durationMin,
          mode: "ONLINE",
          meetingUrl: meetingUrl || "https://meet.google.com/demo-slot",
          notes: interviewNotes,
        }),
      });
      alert("Interview scheduled successfully! Student has been notified.");
      setSchedulingApp(null);
      loadApplications();
    } catch (err: any) {
      alert(err?.message || "Failed to schedule interview");
    } finally {
      setScheduling(false);
    }
  };

  const filteredApps = applications.filter((a) => {
    if (statusFilter === "ALL") return true;
    return a.status === statusFilter;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/clubs/${slug}`)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Club View
        </button>
      </div>

      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Reviewer & Lead Portal</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Recruitment Applications Review
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Inspect candidate answers, portfolio showcase work, shortlist candidates, and schedule interview meeting links.
        </p>

        {/* Status filters */}
        <div className="flex items-center gap-1.5 pt-3 overflow-x-auto text-xs no-scrollbar">
          {["ALL", "APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED", "REJECTED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                statusFilter === st
                  ? "bg-slate-900 text-white shadow-sm"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {st} {st !== "ALL" && `(${applications.filter((a) => a.status === st).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* Applications list */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading applicants...</div>
      ) : filteredApps.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center text-xs text-slate-500 font-semibold shadow-sm">
          No applications match the selected status filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5"
            >
              {/* Candidate Info Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-base font-extrabold shadow-sm"
                    style={{ backgroundColor: app.user.avatarColor || "#6366f1" }}
                  >
                    {app.user.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/u/${app.user.id}`}
                        target="_blank"
                        className="text-base font-extrabold text-slate-900 hover:text-indigo-600 flex items-center gap-1"
                      >
                        <span>{app.user.name}</span>
                        <ExternalLink className="w-3 h-3 text-slate-400" />
                      </Link>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {app.driveDomain.domain.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">
                      {app.user.department} • Semester {app.user.semester}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-center">
                  <span className="text-xs font-extrabold px-3 py-1 rounded-xl bg-slate-100 text-slate-800">
                    Status: {app.status}
                  </span>
                </div>
              </div>

              {/* Skills and Interests */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                    Skills:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {app.user.skills.map((s: any) => (
                      <span
                        key={s.name}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]"
                      >
                        {s.name} (L{s.level})
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                    Interests:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {app.user.interests.map((i: any) => (
                      <span
                        key={i.name}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium text-[11px]"
                      >
                        {i.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Answers */}
              {Object.keys(app.answers).length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Screening Responses:
                  </span>
                  {Object.entries(app.answers).map(([question, answer]: any) => (
                    <div key={question} className="space-y-0.5">
                      <div className="font-bold text-slate-700">{question}</div>
                      <div className="text-slate-600 bg-white p-2.5 rounded-xl border border-slate-200/60 leading-relaxed">
                        {answer}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Attached Showcase Items */}
              {app.showcaseItems && app.showcaseItems.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Attached Portfolio Showcase ({app.showcaseItems.length}):
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {app.showcaseItems.map((item: any) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl border border-slate-200 bg-slate-50/50 flex gap-3 items-center text-xs"
                      >
                        {item.mediaUrl && (
                          <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-900 flex-shrink-0">
                            <img src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-slate-900 truncate">{item.title}</div>
                          <div className="text-[11px] text-indigo-600 font-semibold">{item.category}</div>
                          {item.externalUrl && (
                            <a
                              href={item.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] font-bold text-indigo-600 hover:underline inline-flex items-center gap-0.5 pt-0.5"
                            >
                              <span>View Project</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Scheduled interview info (if present) */}
              {app.interview && (
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-indigo-950">
                      Interview: {new Date(app.interview.startsAt).toLocaleString()} ({app.interview.durationMin}m)
                    </span>
                  </div>
                  {app.interview.meetingUrl && (
                    <a
                      href={app.interview.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-extrabold text-indigo-700 hover:underline flex items-center gap-1"
                    >
                      <span>Open Meeting</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}

              {/* Reviewer Actions Toolbar */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
                {app.status === "APPLIED" && (
                  <button
                    onClick={() => updateStatus(app.id, "SHORTLISTED")}
                    className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold border border-indigo-200 transition-colors"
                  >
                    Shortlist
                  </button>
                )}

                <button
                  onClick={() => {
                    setSchedulingApp(app);
                    setInterviewDate(new Date(Date.now() + 86400000).toISOString().slice(0, 16));
                    setMeetingUrl("https://meet.google.com/pes-club-interview");
                    setInterviewNotes("Portfolio walkthrough and domain questions.");
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <Video className="w-3.5 h-3.5" />
                  <span>Schedule Interview</span>
                </button>

                {app.status !== "SELECTED" && (
                  <button
                    onClick={() => updateStatus(app.id, "SELECTED")}
                    className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold border border-emerald-200 transition-colors flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Select & Induct</span>
                  </button>
                )}

                {app.status !== "REJECTED" && (
                  <button
                    onClick={() => {
                      const note = prompt("Optional feedback note for student:");
                      updateStatus(app.id, "REJECTED", note || undefined);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold border border-rose-200 transition-colors"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Interview Modal */}
      {schedulingApp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-indigo-600" />
                Schedule Online Interview
              </h3>
              <button
                onClick={() => setSchedulingApp(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleInterview} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Interview Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="120"
                  required
                  value={durationMin}
                  onChange={(e) => setDurationMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Google Meet / Zoom URL</label>
                <input
                  type="url"
                  required
                  placeholder="https://meet.google.com/abc-xyz"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Reviewer Note / Prep Instructions</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Please bring a 5 minute demo of your project..."
                  value={interviewNotes}
                  onChange={(e) => setInterviewNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSchedulingApp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scheduling}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-md shadow-indigo-200 disabled:opacity-50"
                >
                  {scheduling ? "Scheduling..." : "Confirm & Send Link"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
