import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  Award,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Flame,
  ArrowLeft,
  Check,
  Layers,
  FileText,
  Clock,
  AlertCircle,
  X,
  Plus,
} from "lucide-react";

export const RecruitmentDrive: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [drive, setDrive] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [myShowcase, setMyShowcase] = useState<any[]>([]);

  // Apply modal state
  const [selectedDomain, setSelectedDomain] = useState<any | null>(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedShowcaseIds, setSelectedShowcaseIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadDrive = () => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      api(`/drives/${id}`),
      api<any[]>("/me/showcase").catch(() => []),
    ])
      .then(([driveData, showcaseData]) => {
        setDrive(driveData);
        setMyShowcase(showcaseData || []);
      })
      .catch((err) => {
        alert(err?.message || "Failed to load recruitment drive");
        navigate("/clubs");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDrive();
  }, [id]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDomain) return;
    setSubmitting(true);
    try {
      await api(`/drives/${id}/apply`, {
        method: "POST",
        body: JSON.stringify({
          domainIds: [selectedDomain.id],
          answers,
          showcaseIds: selectedShowcaseIds,
          externalFormSubmitted: formSubmitted,
        }),
      });
      alert("Application submitted successfully!");
      setSelectedDomain(null);
      loadDrive();
    } catch (err: any) {
      alert(err?.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !drive) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading recruitment drive...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/clubs/${drive.club.slug}`)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {drive.club.name}
        </button>

        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
        >
          <span>View My Applications</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
              <Flame className="w-3.5 h-3.5 fill-current text-amber-500" />
              <span>Official Recruitment Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {drive.title}
            </h1>
            <p className="text-xs text-slate-500 font-semibold">{drive.club.name} • {drive.club.campus} Campus</p>
          </div>

          <div className="text-right text-xs">
            <div className="text-slate-400 font-semibold">Deadline</div>
            <div className="text-rose-600 font-extrabold text-sm">
              {new Date(drive.closesAt).toLocaleDateString()}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-3xl pt-2 border-t border-slate-100">
          {drive.description}
        </p>

        {/* Eligibility row */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-2 text-xs text-slate-700">
          <AlertCircle className="w-4 h-4 text-indigo-600 flex-shrink-0" />
          <div>
            <span className="font-bold">Eligibility: </span>
            <span>{drive.eligibility}</span>
          </div>
        </div>
      </div>

      {/* Domain hiring cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
            Available Domains for Induction ({drive.domains.length})
          </h2>
          <span className="text-xs text-slate-400 font-semibold">You may apply to multiple domains</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drive.domains.map((dd: any) => {
            const hasApplied = !!dd.myApplication;
            return (
              <div
                key={dd.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-600" />
                      {dd.domain.name}
                    </h3>
                    {dd.seats && (
                      <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700">
                        {dd.seats} open seats
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{dd.domain.description}</p>

                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                    <span className="font-extrabold text-slate-700 block">Domain Requirements:</span>
                    <p className="text-slate-600 leading-relaxed text-[11px]">{dd.requirements}</p>
                  </div>

                  {/* Sample Domain Work */}
                  {dd.domain.works && dd.domain.works.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                        Recent Domain Work:
                      </span>
                      <div className="space-y-1">
                        {dd.domain.works.slice(0, 2).map((w: any) => (
                          <div key={w.id} className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            <span className="truncate">{w.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Application CTA */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  {hasApplied ? (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Status: {dd.myApplication.status}</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setSelectedDomain(dd);
                        setAnswers({});
                        setFormSubmitted(false);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all"
                    >
                      <span>Apply for {dd.domain.name}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Apply Modal */}
      {selectedDomain && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Apply for {selectedDomain.domain.name}
                </h3>
                <p className="text-xs text-slate-500">{drive.club.name} Induction</p>
              </div>
              <button
                onClick={() => setSelectedDomain(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4 text-xs">
              {/* Google Form Link (if provided) */}
              {selectedDomain.formUrl && (
                <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                  <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-700" />
                    <span>External Google Form Required</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    This domain uses a Google Form for technical screening questionnaires. Please fill out the form and check the confirmation below.
                  </p>
                  <a
                    href={selectedDomain.formUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm transition-colors"
                  >
                    <span>Open Official Google Form</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <label className="flex items-center gap-2 pt-1 cursor-pointer font-bold text-amber-950">
                    <input
                      type="checkbox"
                      checked={formSubmitted}
                      onChange={(e) => setFormSubmitted(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded"
                    />
                    <span>I confirm I have submitted the external Google Form</span>
                  </label>
                </div>
              )}

              {/* In-app questions */}
              {selectedDomain.questions && selectedDomain.questions.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px]">
                    Club Screening Questions
                  </h4>
                  {selectedDomain.questions.map((q: string, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <label className="block font-bold text-slate-700">{q}</label>
                      <textarea
                        rows={2}
                        required
                        value={answers[q] || ""}
                        onChange={(e) => setAnswers({ ...answers, [q]: e.target.value })}
                        placeholder="Write your answer..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Attach Showcase Portfolio Items */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-slate-700 uppercase tracking-wider text-[11px]">
                    Attach Portfolio Items from Showcase
                  </h4>
                  <Link
                    to={`/u/${user?.id}`}
                    target="_blank"
                    className="text-[11px] font-bold text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>Add to showcase</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

                {myShowcase.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto p-1">
                    {myShowcase.map((item) => {
                      const selected = selectedShowcaseIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => {
                            if (selected) {
                              setSelectedShowcaseIds(selectedShowcaseIds.filter((x) => x !== item.id));
                            } else {
                              setSelectedShowcaseIds([...selectedShowcaseIds, item.id]);
                            }
                          }}
                          className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                            selected
                              ? "bg-indigo-50 border-indigo-300 text-indigo-900"
                              : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <div>
                            <div className="font-bold">{item.title}</div>
                            <div className="text-[10px] text-slate-500">
                              {item.category} • {item.role || "Creator"}
                            </div>
                          </div>
                          {selected && <Check className="w-4 h-4 text-indigo-600" />}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400">
                    No portfolio projects in your profile showcase yet.
                  </p>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedDomain(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-md shadow-indigo-200 disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
