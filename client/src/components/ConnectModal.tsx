import React, { useState } from "react";
import { api } from "../lib/api.js";
import {
  Send,
  Shield,
  X,
  AlertCircle,
  Target,
  Trophy,
  Wrench,
  BookOpen,
  Calendar,
  Gamepad2,
  MessageSquare,
} from "lucide-react";

interface ConnectModalProps {
  userId: string;
  userName: string;
  defaultReason?: string;
  defaultMessage?: string;
  onClose: () => void;
  onSuccess: () => void;
}

const REASONS = [
  { key: "SHARED_INTEREST", label: "Shared Interest", icon: Target },
  { key: "HACKATHON", label: "Hackathon Teammate", icon: Trophy },
  { key: "PROJECT", label: "Project Collaboration", icon: Wrench },
  { key: "STUDY", label: "Study Partner", icon: BookOpen },
  { key: "EVENT", label: "Attend Event Together", icon: Calendar },
  { key: "HOBBY", label: "Hobby / Gaming / Sports", icon: Gamepad2 },
  { key: "OTHER", label: "Other", icon: MessageSquare },
];

export const ConnectModal: React.FC<ConnectModalProps> = ({
  userId,
  userName,
  defaultReason,
  defaultMessage,
  onClose,
  onSuccess,
}) => {
  const [reason, setReason] = useState(defaultReason || "SHARED_INTEREST");
  const [message, setMessage] = useState(defaultMessage || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await api("/connections", {
        method: "POST",
        body: JSON.stringify({
          toId: userId,
          reason,
          message: message.trim() || undefined,
        }),
      });
      onSuccess();
    } catch (err: any) {
      setError(err?.message || "Failed to send connection request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Connect with {userName}</h3>
            <p className="text-xs text-slate-500">
              PESUnify requires a purpose for every connection to protect student privacy.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Why do you want to connect? <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {REASONS.map((r) => (
                <button
                  type="button"
                  key={r.key}
                  onClick={() => setReason(r.key)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                    reason === r.key
                      ? "border-indigo-600 bg-indigo-50/80 text-indigo-900 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 text-slate-700"
                  }`}
                >
                  <r.icon className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Introduction Message (Optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Hey! Saw you're into Blender and Unity. Looking for 3D assets for our hackathon project..."
              maxLength={300}
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none placeholder:text-slate-400"
            />
            <div className="text-[10px] text-slate-400 text-right mt-1">
              {message.length}/300 characters
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            <Shield className="w-4 h-4 text-indigo-600 flex-shrink-0" />
            <span>
              Your phone number, email and private social links will <strong>never</strong> be shared until {userName.split(" ")[0]} accepts.
            </span>
          </div>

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
              className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl shadow-md shadow-indigo-200 flex items-center gap-1.5 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{loading ? "Sending..." : "Send Request"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
