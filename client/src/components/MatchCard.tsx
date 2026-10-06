import React, { useState } from "react";
import { Link } from "react-router-dom";
import { UserCheck, Sparkles, HelpCircle, Check, UserPlus, X } from "lucide-react";
import { ConnectModal } from "./ConnectModal.js";

interface MatchCardProps {
  user: {
    id: string;
    name: string;
    department: string;
    semester: number;
    campus: string;
    avatarColor: string;
    bio?: string;
    interests: { name: string; emoji: string }[];
    skills: { name: string; level: number }[];
    lookingFor: string[];
  };
  score?: number;
  reasons?: string[];
  requested?: boolean;
  onConnected?: () => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  user,
  score,
  reasons = [],
  requested = false,
  onConnected,
}) => {
  const [showWhy, setShowWhy] = useState(false);
  const [showConnect, setShowConnect] = useState(false);
  const [hasRequested, setHasRequested] = useState(requested);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative group">
      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-2.5 mb-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-white text-base sm:text-lg font-bold shadow-sm flex-shrink-0"
              style={{ backgroundColor: user.avatarColor || "#6366f1" }}
            >
              {user.name[0]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="min-w-0">
                <Link
                  to={`/u/${user.id}`}
                  className="font-bold text-slate-900 hover:text-indigo-600 transition-colors text-sm sm:text-base truncate block"
                  title={user.name}
                >
                  {user.name}
                </Link>
              </div>
              <div
                className="flex items-center gap-1 text-[10px] sm:text-[11px] text-emerald-700 font-semibold mt-0.5 truncate"
                title="Verified PES Student"
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                <span className="truncate">Verified PES Student</span>
              </div>
              <div
                className="text-[10px] sm:text-[11px] text-slate-500 truncate"
                title={`${user.department} • Sem ${user.semester} • ${user.campus} Campus`}
              >
                {user.department} • Sem {user.semester} • {user.campus} Campus
              </div>
            </div>
          </div>

          {/* Connection Match Badge with "Why" popover */}
          {score !== undefined && (
            <div className="relative flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowWhy(!showWhy)}
                className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-extrabold flex items-center gap-1 shadow-sm transition-transform active:scale-95 whitespace-nowrap flex-shrink-0 ${
                  score >= 75
                    ? "bg-gradient-to-r from-emerald-50 to-teal-50 text-teal-800 border border-teal-200"
                    : score >= 50
                    ? "bg-gradient-to-r from-indigo-50 to-blue-50 text-indigo-800 border border-indigo-200"
                    : "bg-slate-100 text-slate-700 border border-slate-200"
                }`}
                title="Click to see why you matched"
              >
                <Sparkles className="w-3 h-3 text-amber-500 flex-shrink-0" />
                <span>{score}% Match</span>
                <HelpCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-400 hover:text-slate-600 ml-0.5 flex-shrink-0" />
              </button>

              {/* "Why am I seeing this?" Tooltip Dialog */}
              {showWhy && (
                <div className="absolute right-0 top-8 w-60 sm:w-64 max-w-[calc(100vw-2rem)] bg-slate-900 text-white p-3 rounded-xl shadow-2xl z-30 text-xs border border-slate-800 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-slate-800">
                    <span className="font-bold text-indigo-300">Why am I seeing this?</span>
                    <button
                      onClick={() => setShowWhy(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {reasons.length > 0 ? (
                    <ul className="space-y-1 text-slate-300">
                      {reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Check className="w-3 h-3 text-emerald-400 mt-0.5 flex-shrink-0" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400">Matched based on campus proximity and shared interests.</p>
                  )}
                  <p className="text-[10px] text-slate-400 mt-2 italic">
                    Calculated via weighted Jaccard similarity.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
            {user.bio}
          </p>
        )}

        {/* Interests Chips */}
        <div className="mb-3">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
            Interests
          </div>
          <div className="flex flex-wrap gap-1.5">
            {user.interests.slice(0, 4).map((i) => (
              <span
                key={i.name}
                className="inline-flex items-center text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium"
              >
                {i.name}
              </span>
            ))}
            {user.interests.length > 4 && (
              <span className="text-[10px] text-slate-400 self-center">
                +{user.interests.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Skills Chips */}
        {user.skills.length > 0 && (
          <div className="mb-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Skills
            </div>
            <div className="flex flex-wrap gap-1.5">
              {user.skills.slice(0, 4).map((s) => (
                <span
                  key={s.name}
                  className="text-[11px] bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 rounded-md font-semibold"
                >
                  {s.name}
                </span>
              ))}
              {user.skills.length > 4 && (
                <span className="text-[10px] text-slate-400 self-center">
                  +{user.skills.length - 4} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <Link
          to={`/u/${user.id}`}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
        >
          View Profile
        </Link>

        {hasRequested ? (
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-semibold">
            <Check className="w-3.5 h-3.5" />
            Requested
          </span>
        ) : (
          <button
            type="button"
            onClick={() => setShowConnect(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shadow-indigo-200 transition-all active:scale-95"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Connect
          </button>
        )}
      </div>

      {/* Connect Intent Modal */}
      {showConnect && (
        <ConnectModal
          userId={user.id}
          userName={user.name}
          onClose={() => setShowConnect(false)}
          onSuccess={() => {
            setHasRequested(true);
            setShowConnect(false);
            onConnected?.();
          }}
        />
      )}
    </div>
  );
};
