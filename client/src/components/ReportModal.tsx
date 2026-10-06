import React, { useState } from "react";
import { api } from "../lib/api.js";
import { AlertTriangle, ShieldAlert, X, Check } from "lucide-react";

interface ReportModalProps {
  targetUserId?: string;
  targetUserName?: string;
  targetPostId?: string;
  targetMessageId?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

const CATEGORIES = [
  { key: "HARASSMENT", label: "Harassment or Bullying" },
  { key: "SPAM", label: "Spam or Scam Links" },
  { key: "SEXUAL_HARASSMENT", label: "Sexual Harassment" },
  { key: "INAPPROPRIATE", label: "Inappropriate Content" },
  { key: "HATE", label: "Hate Speech or Hostility" },
  { key: "IMPERSONATION", label: "Impersonation / Fake Student" },
  { key: "STALKING", label: "Stalking / Persistent Unwanted Contact" },
  { key: "OTHER", label: "Other Rule Violation" },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  targetUserId,
  targetUserName,
  targetPostId,
  targetMessageId,
  onClose,
  onSuccess,
}) => {
  const [category, setCategory] = useState("HARASSMENT");
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api("/reports", {
        method: "POST",
        body: JSON.stringify({
          targetUserId,
          targetPostId,
          targetMessageId,
          category,
          details: details.trim() || undefined,
          alsoBlock,
        }),
      });
      setSubmitted(true);
      onSuccess?.();
    } catch (err: any) {
      alert(err?.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-rose-50/70 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-100 text-rose-700">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Submit Campus Report</h3>
              <p className="text-xs text-slate-500">
                {targetUserName ? `Report regarding ${targetUserName}` : "Report inappropriate activity"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 text-center space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-6 h-6 text-emerald-600" />
            </div>
            <h4 className="font-bold text-slate-800 text-base">Report Submitted</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Campus moderators have been notified and will review this report against PES community guidelines.
              {alsoBlock && " This student has also been blocked from interacting with you."}
            </p>
            <button
              onClick={onClose}
              className="mt-3 px-5 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Violation Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white font-medium focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Additional Context
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Describe what occurred. Moderators review message logs and previous strikes."
                maxLength={500}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-100 outline-none placeholder:text-slate-400"
              />
            </div>

            {targetUserId && (
              <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer bg-slate-50 p-3 rounded-xl border border-slate-100">
                <input
                  type="checkbox"
                  checked={alsoBlock}
                  onChange={(e) => setAlsoBlock(e.target.checked)}
                  className="rounded text-rose-600 mt-0.5 focus:ring-rose-400"
                />
                <span>
                  <strong>Block this student immediately.</strong> They will no longer see your profile, message you, or appear in your recommendations.
                </span>
              </label>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl shadow-md shadow-rose-200 flex items-center gap-1.5 transition-all"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{loading ? "Submitting..." : "Submit Report"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
