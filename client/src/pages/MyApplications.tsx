import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  FileText,
  Calendar,
  Clock,
  Video,
  MapPin,
  ExternalLink,
  Download,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Award,
} from "lucide-react";

export const MyApplications: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api<any[]>("/me/applications")
      .then((data) => setApplications(data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const steps = ["APPLIED", "SHORTLISTED", "INTERVIEW", "SELECTED"];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
          <FileText className="w-3.5 h-3.5" />
          <span>Club Recruitments Tracking</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Club Applications & Interviews
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Track induction status, view reviewer notes, and join scheduled online interview meetings for official PES University clubs.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading your applications...</div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center shadow-sm space-y-3">
          <Award className="w-10 h-10 text-slate-300 mx-auto" />
          <h2 className="text-sm font-extrabold text-slate-700">No applications submitted yet</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Browse open recruitment drives in the clubs directory and submit applications to domain teams.
          </p>
          <Link
            to="/clubs"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all"
          >
            <span>Browse Active Clubs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const isRejected = app.status === "REJECTED";
            const isSelected = app.status === "SELECTED";
            const currentStepIdx = steps.indexOf(app.status);

            return (
              <div
                key={app.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-base font-extrabold shadow-sm"
                      style={{ backgroundColor: app.drive.club.accentColor || "#6366f1" }}
                    >
                      {app.drive.club.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-extrabold text-slate-900">{app.drive.club.name}</h2>
                        <Link
                          to={`/clubs/${app.drive.club.slug}`}
                          className="text-slate-400 hover:text-indigo-600"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                      <div className="text-xs font-bold text-indigo-600 mt-0.5">
                        Domain: {app.driveDomain.domain.name}
                      </div>
                    </div>
                  </div>

                  <div className="text-right text-xs">
                    <span className="text-slate-400 block font-medium">Applied on</span>
                    <span className="font-bold text-slate-700">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Status Timeline */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                    Recruitment Progress
                  </span>

                  {isRejected ? (
                    <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800 flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                      <div>
                        <div>Application Not Shortlisted</div>
                        {app.reviewerNote && (
                          <div className="text-[11px] font-normal text-rose-700 mt-0.5">
                            Note: {app.reviewerNote}
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2">
                      {steps.map((st, idx) => {
                        const done = idx <= currentStepIdx;
                        const current = idx === currentStepIdx;
                        return (
                          <div
                            key={st}
                            className={`p-2.5 rounded-2xl border text-center text-xs font-bold transition-all ${
                              current
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                                : done
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-slate-50 text-slate-400 border-slate-200/60"
                            }`}
                          >
                            <div className="text-[10px] uppercase tracking-wider opacity-80">
                              Step {idx + 1}
                            </div>
                            <div className="text-[11px] truncate mt-0.5">{st}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Interview Details Card */}
                {app.interview && (
                  <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Video className="w-4 h-4 text-indigo-700" />
                        <h3 className="text-xs font-extrabold text-indigo-900 uppercase tracking-wider">
                          Recruitment Interview Scheduled
                        </h3>
                      </div>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">
                        {app.interview.mode === "ONLINE" ? "Online Meeting" : "In-Person"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="flex items-center gap-2 text-slate-700">
                        <Calendar className="w-4 h-4 text-indigo-600" />
                        <span className="font-bold">
                          {new Date(app.interview.startsAt).toLocaleDateString([], {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                          {" at "}
                          {new Date(app.interview.startsAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-slate-700">
                        <Clock className="w-4 h-4 text-indigo-600" />
                        <span className="font-semibold">Duration: {app.interview.durationMin} minutes</span>
                      </div>
                    </div>

                    {app.interview.notes && (
                      <p className="text-xs text-indigo-950 font-medium bg-white/70 p-3 rounded-xl border border-indigo-100">
                        {app.interview.notes}
                      </p>
                    )}

                    {/* Interview Action Buttons */}
                    <div className="flex items-center gap-3 pt-2">
                      {app.interview.meetingUrl && (
                        <a
                          href={app.interview.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-200 transition-all"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Online Interview</span>
                          <ExternalLink className="w-3 h-3 ml-0.5" />
                        </a>
                      )}

                      {/* Download .ics iCalendar file */}
                      <a
                        href={`/api/interviews/${app.interview.id}/ics`}
                        download
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-200 transition-colors shadow-sm"
                      >
                        <Download className="w-3.5 h-3.5 text-slate-500" />
                        <span>Add to Calendar (.ics)</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Selected notification */}
                {isSelected && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-bold flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                    <div>
                      <div>Congratulations! You have been inducted into {app.drive.club.name}.</div>
                      <div className="font-normal text-[11px] text-emerald-700 mt-0.5">
                        You have been granted official membership in the {app.driveDomain.domain.name} domain.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
