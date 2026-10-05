import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { Users, Plus, Check, ArrowRight } from "lucide-react";

export const Communities: React.FC = () => {
  const [communities, setCommunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    api("/communities")
      .then(setCommunities)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleJoin = async (id: string, joined: boolean) => {
    try {
      await api(`/communities/${id}/${joined ? "leave" : "join"}`, { method: "POST" });
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to update membership");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Campus Interest Communities
        </h1>
        <p className="text-xs text-slate-500">
          Join spaces organized around hobbies, gaming, Japanese learning, AI research, and robotics.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading communities...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {communities.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 rounded-2xl bg-slate-50 border border-slate-100">{c.emoji}</span>
                    <div>
                      <Link to={`/c/${c.slug}`} className="font-extrabold text-base text-slate-900 hover:text-indigo-600">
                        {c.name}
                      </Link>
                      <div className="text-xs text-slate-400 font-medium mt-0.5">
                        {c._count.members} active members
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                  {c.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {c.tags.map((t: string) => (
                    <span key={t} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => handleToggleJoin(c.id, c.joined)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                    c.joined
                      ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-200"
                  }`}
                >
                  {c.joined ? "Joined ✓" : "+ Join Community"}
                </button>

                <Link to={`/c/${c.slug}`} className="font-bold text-indigo-600 hover:underline">
                  Discussions →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
