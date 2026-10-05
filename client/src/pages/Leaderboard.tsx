import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { Trophy, Medal, Award, Star, BookOpen, MessageSquare, Users } from "lucide-react";

export const Leaderboard: React.FC = () => {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/leaderboard")
      .then(setLeaders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
          <Trophy className="w-6 h-6 text-amber-500" />
          <span>Campus Contributor Leaderboard</span>
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Points awarded strictly for <strong>helpful contributions</strong> (resource uploads, verified answers, positive collaboration feedback) — never for message volume.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Calculating contributions...</div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="divide-y divide-slate-100">
            {leaders.map((row, idx) => {
              const rank = idx + 1;
              return (
                <div
                  key={row.user.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    {/* Rank Badge */}
                    <div className="w-8 flex justify-center flex-shrink-0">
                      {rank === 1 ? (
                        <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-950 font-black text-sm flex items-center justify-center shadow-md">
                          1
                        </div>
                      ) : rank === 2 ? (
                        <div className="w-8 h-8 rounded-full bg-slate-300 text-slate-800 font-black text-sm flex items-center justify-center">
                          2
                        </div>
                      ) : rank === 3 ? (
                        <div className="w-8 h-8 rounded-full bg-amber-700/60 text-white font-black text-sm flex items-center justify-center">
                          3
                        </div>
                      ) : (
                        <span className="font-bold text-slate-400 text-sm">{rank}</span>
                      )}
                    </div>

                    {/* User Info */}
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                        style={{ backgroundColor: row.user.avatarColor || "#6366f1" }}
                      >
                        {row.user.name[0]}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Link to={`/u/${row.user.id}`} className="font-bold text-sm text-slate-900 hover:text-indigo-600">
                            {row.user.name}
                          </Link>
                          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-500">
                            {row.department}
                          </span>
                        </div>

                        {/* Badges */}
                        <div className="flex flex-wrap gap-1 mt-1">
                          {row.badges.map((b: string) => (
                            <span key={b} className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              {b}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Points & Breakdown */}
                  <div className="flex items-center gap-6 sm:text-right self-end sm:self-auto">
                    <div className="text-xs text-slate-500 hidden md:block">
                      <span>{row.breakdown.resources} res pts</span> •{" "}
                      <span>{row.breakdown.answers} answer pts</span> •{" "}
                      <span>{row.breakdown.teams} team pts</span>
                    </div>

                    <div className="bg-indigo-50 px-3.5 py-1.5 rounded-xl border border-indigo-100 text-center flex-shrink-0">
                      <div className="text-base font-black text-indigo-900">{row.points}</div>
                      <div className="text-[9px] uppercase font-bold text-indigo-600 tracking-wider">
                        Reputation
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
