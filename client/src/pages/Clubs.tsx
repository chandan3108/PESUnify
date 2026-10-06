import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Award,
  Search,
  Users,
  ShieldCheck,
  Calendar,
  Sparkles,
  ArrowRight,
  Flame,
  CheckCircle2,
  ExternalLink,
  Plus,
  Bell,
} from "lucide-react";

export const Clubs: React.FC = () => {
  const [clubs, setClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>("ALL");
  const [campus, setCampus] = useState<string>("ALL");
  const [recruitingOnly, setRecruitingOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "ALL") params.set("category", category);
    if (campus !== "ALL") params.set("campus", campus);
    if (recruitingOnly) params.set("recruiting", "true");

    api(`/clubs?${params.toString()}`)
      .then((data: any) => setClubs(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [category, campus, recruitingOnly]);

  const categories = [
    { key: "ALL", label: "All Categories" },
    { key: "TECH", label: "Technical" },
    { key: "CULTURAL", label: "Cultural & Arts" },
    { key: "SPORTS", label: "Sports" },
    { key: "LITERARY", label: "Literary & Quizzing" },
    { key: "ENTREPRENEURSHIP", label: "Entrepreneurship" },
  ];

  const filteredClubs = clubs.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.tagline.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <Award className="w-3.5 h-3.5" />
            <span>Official University Clubs & Societies</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Discover Campus Clubs, Domains & Recruitments
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Explore club domains across Events & Logistics, Design, PR & Communications, and Technical engineering. Inspect past domain work, view leadership rosters, and apply for open recruitment drives.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-2 flex-shrink-0">
          <Link
            to="/clubs/new"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Register Club</span>
          </Link>
          <Link
            to="/applications"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>My Applications & Status</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search clubs by name, domain, or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs bg-slate-50 hover:bg-slate-100/80 focus:bg-white rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium transition-all"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            {/* Campus dropdown */}
            <select
              value={campus}
              onChange={(e) => setCampus(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Campuses</option>
              <option value="RR">RR Campus</option>
              <option value="EC">EC Campus</option>
            </select>

            {/* Recruiting Now Toggle */}
            <button
              onClick={() => setRecruitingOnly(!recruitingOnly)}
              className={`px-3 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-all border ${
                recruitingOnly
                  ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Recruiting Now</span>
            </button>
          </div>
        </div>

        {/* Categories Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar text-xs">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategory(cat.key)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                category === cat.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Clubs Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading university clubs...</div>
      ) : filteredClubs.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-slate-200/90 p-8">
          <Award className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-500">No clubs match the selected filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClubs.map((club) => (
            <Link
              key={club.id}
              to={`/clubs/${club.slug}`}
              className="group bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Cover header */}
              <div
                className="h-32 w-full relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${club.accentColor || "#6366f1"} 0%, #0f172a 100%)`,
                }}
              >
                {club.coverUrl && (
                  <img
                    src={club.coverUrl}
                    alt={club.name}
                    className="w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-300"
                  />
                )}

                {/* Recruiting ribbon */}
                {club.recruiting && (
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-extrabold uppercase tracking-wider shadow-md">
                      <Flame className="w-3 h-3 fill-current" />
                      Recruiting Now
                    </span>
                  </div>
                )}

                {/* Category & Campus */}
                <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                    {club.category}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-white/20 backdrop-blur-md text-white text-[10px] font-bold">
                    {club.campus} Campus
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                      {club.name}
                    </h2>
                    {club.verified && (
                      <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {club.tagline}
                  </p>
                </div>

                {/* Domains chips */}
                {club.domains && club.domains.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {club.domains.slice(0, 4).map((d: any) => (
                      <span
                        key={d.id}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600"
                      >
                        {d.name}
                      </span>
                    ))}
                    {club.domains.length > 4 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-400">
                        +{club.domains.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {/* Footer Info */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {club.memberCount} members
                    </span>
                    <span className="flex items-center gap-1">
                      <Bell className="w-3.5 h-3.5 text-slate-400" />
                      {club.followersCount ?? 0} followers
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-indigo-600 font-extrabold group-hover:translate-x-0.5 transition-transform">
                    <span>View Club</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
