import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import { MatchCard } from "../components/MatchCard.js";
import { Search, Filter, Users, X } from "lucide-react";

export const People: React.FC = () => {
  const [people, setPeople] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [taxonomy, setTaxonomy] = useState<{
    interests: { name: string; emoji: string }[];
    skills: string[];
    goals: { key: string; label: string; emoji: string }[];
  }>({ interests: [], skills: [], goals: [] });

  const [selectedInterest, setSelectedInterest] = useState<string>("");
  const [selectedSkill, setSelectedSkill] = useState<string>("");
  const [selectedGoal, setSelectedGoal] = useState<string>("");
  const [searchName, setSearchName] = useState("");

  const loadData = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedInterest) params.set("interest", selectedInterest);
    if (selectedSkill) params.set("skill", selectedSkill);
    if (selectedGoal) params.set("lookingFor", selectedGoal);
    if (searchName) params.set("q", searchName);

    api(`/discover/people?${params.toString()}`)
      .then((data) => setPeople(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api("/taxonomy").then(setTaxonomy);
  }, []);

  useEffect(() => {
    loadData();
  }, [selectedInterest, selectedSkill, selectedGoal, searchName]);

  const clearFilters = () => {
    setSelectedInterest("");
    setSelectedSkill("");
    setSelectedGoal("");
    setSearchName("");
  };

  const hasFilters = selectedInterest || selectedSkill || selectedGoal || searchName;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Discover Campus Peers
          </h1>
          <p className="text-xs text-slate-500">
            Browse verified students across PES University filtered by your current needs.
          </p>
        </div>

        {/* Search input */}
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by student name..."
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:border-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* Filter Chips Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <span>Filter By:</span>
          </div>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Clear all
            </button>
          )}
        </div>

        {/* Interests dropdown */}
        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={selectedInterest}
            onChange={(e) => setSelectedInterest(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none"
          >
            <option value="">All Interests</option>
            {taxonomy.interests.map((i) => (
              <option key={i.name} value={i.name}>
                {i.emoji} {i.name}
              </option>
            ))}
          </select>

          {/* Skills dropdown */}
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none"
          >
            <option value="">All Skills</option>
            {taxonomy.skills.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {/* Goals dropdown */}
          <select
            value={selectedGoal}
            onChange={(e) => setSelectedGoal(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 font-medium text-slate-700 outline-none"
          >
            <option value="">All Goals</option>
            {taxonomy.goals.map((g) => (
              <option key={g.key} value={g.key}>
                {g.emoji} {g.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid of Match Cards */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading peers...</div>
      ) : people.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {people.map((p) => (
            <MatchCard
              key={p.user.id}
              user={p.user}
              score={p.score}
              reasons={p.reasons}
              requested={p.requested}
              onConnected={loadData}
            />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-sm text-slate-400 bg-white rounded-2xl border border-slate-200">
          No students match these criteria. Try removing some filters.
        </div>
      )}
    </div>
  );
};
