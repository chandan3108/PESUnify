import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import { Sparkles, ArrowRight, Check, Compass } from "lucide-react";

export const Onboarding: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [taxonomy, setTaxonomy] = useState<{
    interests: { name: string; emoji: string }[];
    skills: string[];
    goals: { key: string; label: string; emoji: string }[];
  }>({ interests: [], skills: [], goals: [] });

  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<{ name: string; level: number }[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/taxonomy").then((data) => {
      setTaxonomy(data);
    });

    if (user) {
      if (user.interests) setSelectedInterests(user.interests.map((i) => i.name));
      if (user.skills) setSelectedSkills(user.skills);
      if (user.lookingFor) setSelectedGoals(user.lookingFor);
      if (user.bio) setBio(user.bio);
    }
  }, [user]);

  const toggleInterest = (name: string) => {
    setSelectedInterests((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const toggleSkill = (name: string) => {
    setSelectedSkills((prev) => {
      const exists = prev.find((x) => x.name === name);
      if (exists) {
        return prev.filter((x) => x.name !== name);
      }
      return [...prev, { name, level: 2 }];
    });
  };

  const toggleGoal = (key: string) => {
    setSelectedGoals((prev) =>
      prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await api("/me/profile", {
        method: "PUT",
        body: JSON.stringify({
          bio,
          interests: selectedInterests,
          skills: selectedSkills,
          lookingFor: selectedGoals,
        }),
      });
      await refreshUser();
      navigate("/");
    } catch (err: any) {
      alert(err?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full mx-auto">
        {/* Progress header */}
        <div className="mb-8 text-center">
          <div className="flex justify-center mb-3">
            <img src="/pesunify-icon.png" alt="PESUnify" className="w-12 h-12 object-contain drop-shadow-md" />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950 text-indigo-300 text-xs font-bold border border-indigo-800 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Smart Profile Setup (Step {step} of 3)
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            {step === 1 && "What are your interests & passions?"}
            {step === 2 && "What skills or tools do you know?"}
            {step === 3 && "What are you looking for right now?"}
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
            PESUnify uses your selections to find complementary teammates and peers without awkward cold DMs.
          </p>

          {/* Stepper Dots */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <div className={`h-1.5 rounded-full transition-all ${step >= 1 ? "w-8 bg-indigo-500" : "w-2 bg-slate-700"}`} />
            <div className={`h-1.5 rounded-full transition-all ${step >= 2 ? "w-8 bg-indigo-500" : "w-2 bg-slate-700"}`} />
            <div className={`h-1.5 rounded-full transition-all ${step >= 3 ? "w-8 bg-indigo-500" : "w-2 bg-slate-700"}`} />
          </div>
        </div>

        {/* Card Body */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          {/* STEP 1: INTERESTS */}
          {step === 1 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select at least 3 interests
                </span>
                <span className="text-xs font-semibold text-indigo-400">
                  {selectedInterests.length} selected
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
                {taxonomy.interests.map((item) => {
                  const active = selectedInterests.includes(item.name);
                  return (
                    <button
                      type="button"
                      key={item.name}
                      onClick={() => toggleInterest(item.name)}
                      className={`flex items-center gap-2 p-3 rounded-2xl border text-left text-xs font-semibold transition-all ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30 scale-[1.02]"
                          : "bg-slate-900/60 text-slate-300 border-slate-700 hover:border-slate-500"
                      }`}
                    >
                      <span className="text-base">{item.emoji}</span>
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={selectedInterests.length < 2}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-bold rounded-xl flex items-center gap-2 text-xs transition-all"
                >
                  <span>Continue to Skills</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SKILLS */}
          {step === 2 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select your skills & technical tools
                </span>
                <span className="text-xs font-semibold text-indigo-400">
                  {selectedSkills.length} selected
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-96 overflow-y-auto pr-1">
                {taxonomy.skills.map((skillName) => {
                  const active = selectedSkills.some((s) => s.name === skillName);
                  return (
                    <button
                      type="button"
                      key={skillName}
                      onClick={() => toggleSkill(skillName)}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-left text-xs font-semibold transition-all ${
                        active
                          ? "bg-teal-600 text-white border-teal-500 shadow-md shadow-teal-600/30 scale-[1.02]"
                          : "bg-slate-900/60 text-slate-300 border-slate-700 hover:border-slate-500"
                      }`}
                    >
                      <span className="truncate">{skillName}</span>
                      {active && <Check className="w-4 h-4 text-white" />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={selectedSkills.length < 1}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 text-white font-bold rounded-xl flex items-center gap-2 text-xs transition-all"
                >
                  <span>Continue to Intent</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: WHAT ARE YOU LOOKING FOR? */}
          {step === 3 && (
            <div>
              <div className="mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Select your connection intents
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-6">
                {taxonomy.goals.map((g) => {
                  const active = selectedGoals.includes(g.key);
                  return (
                    <button
                      type="button"
                      key={g.key}
                      onClick={() => toggleGoal(g.key)}
                      className={`flex items-center gap-2 p-3 rounded-2xl border text-left text-xs font-semibold transition-all ${
                        active
                          ? "bg-amber-600 text-white border-amber-500 shadow-md shadow-amber-600/30 scale-[1.02]"
                          : "bg-slate-900/60 text-slate-300 border-slate-700 hover:border-slate-500"
                      }`}
                    >
                      <span className="text-base">{g.emoji}</span>
                      <span className="truncate">{g.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Short bio / Campus headline (Optional)
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="e.g. Building generative AI tools and indie games. Looking for hackathon teammates and OS study partners."
                  maxLength={250}
                  className="w-full text-xs p-3 rounded-2xl bg-slate-900/80 border border-slate-700 text-white outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="mt-8 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 text-xs text-slate-400 hover:text-white"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={saving || selectedGoals.length === 0}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-xl shadow-indigo-600/30 flex items-center gap-2 text-xs transition-all"
                >
                  <Compass className="w-4 h-4" />
                  <span>{saving ? "Saving..." : "Launch PESUnify"}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
