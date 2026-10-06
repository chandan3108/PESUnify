import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  User,
  Sparkles,
  Zap,
  Lock,
  Globe,
  Users,
  Check,
  ChevronDown,
  ArrowLeft,
  Flame,
  Star,
  Sprout,
  Shield,
  Award,
  Plus,
  X,
  Sliders,
  AtSign,
} from "lucide-react";

const PRESET_INTERESTS = [
  "Anime", "Gaming", "Music", "Digital Art", "Photography", "Fitness", "Cars", "Coding",
  "AI", "Robotics", "Movies", "Books", "Travel", "Japanese Culture", "Entrepreneurship",
  "Design", "Sports", "Game Development", "Competitive Programming", "Hackathons"
];

const PRESET_SKILLS = [
  "Python", "C++", "Java", "JavaScript", "React", "Node.js", "Machine Learning",
  "Deep Learning", "Data Science", "UI/UX", "Figma", "Blender", "Unity", "Unreal Engine",
  "Video Editing", "Public Speaking", "Marketing", "Writing", "Research", "Backend",
  "Flutter", "Cloud/DevOps", "Music Production", "Illustration", "Japanese (JLPT)"
];

const GOAL_OPTIONS = [
  { key: "FRIENDS", label: "Friends & Networking" },
  { key: "STUDY", label: "Study Partners" },
  { key: "HACKATHON", label: "Hackathon Teammates" },
  { key: "PROJECT", label: "Project Collaborators" },
  { key: "CLUBS", label: "Club Members" },
  { key: "EVENTS", label: "Attend Events Together" },
  { key: "MENTOR", label: "Mentorship" },
  { key: "TEACH", label: "Teach / Share Knowledge" },
  { key: "CHAT", label: "Casual Discussions" },
];

const AUDIENCE_BASE_OPTIONS = [
  { key: "EVERYONE", label: "Everyone (Campus Public)", icon: Globe },
  { key: "CONNECTIONS", label: "Connections Only", icon: Users },
  { key: "SPECIFIC_AUDIENCE", label: "Custom Filters (Years & Dept)", icon: Sliders },
  { key: "ONLY_ME", label: "Private (Matching Only)", icon: Lock },
];

export const EditProfile: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Identity & Privacy
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [namePrivacy, setNamePrivacy] = useState<"REAL_NAME" | "USERNAME" | "CONNECTIONS_ONLY">("REAL_NAME");
  const [bio, setBio] = useState("");
  const [avatarColor, setAvatarColor] = useState("#6366f1");
  const [lookingFor, setLookingFor] = useState<string[]>([]);

  // Custom Tag Inputs
  const [customInterestInput, setCustomInterestInput] = useState("");
  const [customSkillInput, setCustomSkillInput] = useState("");

  // Interests with level and multi-criteria audience masking
  const [interests, setInterests] = useState<
    Array<{
      name: string;
      level: number; // 1: Curious, 2: Active, 3: Devoted
      audience: string;
      audienceYears: string[];
      audienceSameDept: boolean;
    }>
  >([]);

  // Skills with level and multi-criteria audience masking
  const [skills, setSkills] = useState<
    Array<{
      name: string;
      level: number; // 1: Beginner, 2: Intermediate, 3: Advanced
      audience: string;
      audienceYears: string[];
      audienceSameDept: boolean;
    }>
  >([]);

  const [activeAudiencePopover, setActiveAudiencePopover] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api(`/users/${user.id}`)
      .then((res: any) => {
        const p = res.profile;
        setName(p.name || user.name);
        setUsername(p.username || user.username || "");
        setNamePrivacy(p.namePrivacy || (user as any).namePrivacy || "REAL_NAME");
        setBio(p.bio || "");
        setAvatarColor(p.avatarColor || "#6366f1");
        setLookingFor(p.lookingFor || []);

        setInterests(
          (p.interests || []).map((i: any) => ({
            name: i.name,
            level: i.level || 1,
            audience: i.audience === "SPECIFIC_YEARS" || i.audience === "SAME_YEAR" || i.audience === "SAME_DEPT"
              ? "SPECIFIC_AUDIENCE"
              : i.audience || "EVERYONE",
            audienceYears: i.audienceYears || (i.audience === "SAME_YEAR" ? [String(Math.ceil((user.semester || 1) / 2))] : []),
            audienceSameDept: i.audienceSameDept ?? (i.audience === "SAME_DEPT"),
          }))
        );

        setSkills(
          (p.skills || []).map((s: any) => ({
            name: s.name,
            level: s.level || 1,
            audience: s.audience === "SPECIFIC_YEARS" || s.audience === "SAME_YEAR" || s.audience === "SAME_DEPT"
              ? "SPECIFIC_AUDIENCE"
              : s.audience || "EVERYONE",
            audienceYears: s.audienceYears || (s.audience === "SAME_YEAR" ? [String(Math.ceil((user.semester || 1) / 2))] : []),
            audienceSameDept: s.audienceSameDept ?? (s.audience === "SAME_DEPT"),
          }))
        );
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [user]);

  // Interest handlers
  const toggleInterest = (interestName: string) => {
    if (interests.some((i) => i.name.toLowerCase() === interestName.toLowerCase())) {
      setInterests(interests.filter((i) => i.name.toLowerCase() !== interestName.toLowerCase()));
    } else {
      setInterests([
        ...interests,
        { name: interestName, level: 1, audience: "EVERYONE", audienceYears: [], audienceSameDept: false },
      ]);
    }
  };

  const handleAddCustomInterest = () => {
    const trimmed = customInterestInput.trim();
    if (!trimmed) return;
    if (!interests.some((i) => i.name.toLowerCase() === trimmed.toLowerCase())) {
      setInterests([
        ...interests,
        { name: trimmed, level: 1, audience: "EVERYONE", audienceYears: [], audienceSameDept: false },
      ]);
    }
    setCustomInterestInput("");
  };

  const removeInterest = (interestName: string) => {
    setInterests(interests.filter((i) => i.name !== interestName));
  };

  const updateInterestLevel = (name: string, level: number) => {
    setInterests(
      interests.map((i) => (i.name === name ? { ...i, level } : i))
    );
  };

  const updateInterestAudience = (
    name: string,
    audience: string,
    audienceYears: string[] = [],
    audienceSameDept: boolean = false
  ) => {
    setInterests(
      interests.map((i) =>
        i.name === name ? { ...i, audience, audienceYears, audienceSameDept } : i
      )
    );
  };

  // Skill handlers
  const toggleSkill = (skillName: string) => {
    if (skills.some((s) => s.name.toLowerCase() === skillName.toLowerCase())) {
      setSkills(skills.filter((s) => s.name.toLowerCase() !== skillName.toLowerCase()));
    } else {
      setSkills([
        ...skills,
        { name: skillName, level: 1, audience: "EVERYONE", audienceYears: [], audienceSameDept: false },
      ]);
    }
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    if (!skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([
        ...skills,
        { name: trimmed, level: 1, audience: "EVERYONE", audienceYears: [], audienceSameDept: false },
      ]);
    }
    setCustomSkillInput("");
  };

  const removeSkill = (skillName: string) => {
    setSkills(skills.filter((s) => s.name !== skillName));
  };

  const updateSkillLevel = (name: string, level: number) => {
    setSkills(
      skills.map((s) => (s.name === name ? { ...s, level } : s))
    );
  };

  const updateSkillAudience = (
    name: string,
    audience: string,
    audienceYears: string[] = [],
    audienceSameDept: boolean = false
  ) => {
    setSkills(
      skills.map((s) =>
        s.name === name ? { ...s, audience, audienceYears, audienceSameDept } : s
      )
    );
  };

  const toggleGoal = (key: string) => {
    if (lookingFor.includes(key)) {
      setLookingFor(lookingFor.filter((g) => g !== key));
    } else {
      setLookingFor([...lookingFor, key]);
    }
  };

  const getAudienceLabel = (item: { audience: string; audienceYears: string[]; audienceSameDept: boolean }) => {
    if (item.audience === "EVERYONE") return "Public";
    if (item.audience === "CONNECTIONS") return "Connections";
    if (item.audience === "ONLY_ME") return "Private";
    const parts: string[] = [];
    if (item.audienceYears.length > 0) parts.push(`Y${item.audienceYears.sort().join(",")}`);
    if (item.audienceSameDept) parts.push(user?.department || "Dept");
    return parts.length ? parts.join(" + ") : "Filtered";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/me/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: name.trim(),
          username: username.trim().replace(/^@/, ""),
          namePrivacy,
          bio,
          avatarColor,
          lookingFor,
          interests,
          skills,
        }),
      });
      await refreshUser?.();
      navigate(`/u/${user?.id}`);
    } catch (err: any) {
      alert(err?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading profile data...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Back button and page header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </button>
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Profile & Privacy Settings
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Student Identity & Anonymity Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600" />
              Student Identity & Anonymity
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              PESUnify is privacy-first. You choose whether to expose your real name or use an anonymous username handle.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Real Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              />
              <p className="text-[10px] text-slate-400 mt-1">
                From your student record. Only revealed based on your choice below.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Unique Username Handle
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400">
                  <AtSign className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                  placeholder="chandu_dev"
                  maxLength={30}
                  className="w-full pl-8 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-mono font-medium"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Unique campus handle (letters, numbers, and underscores).
              </p>
            </div>
          </div>

          {/* Name Privacy Radios */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-800">
              Who Can See Your Real Name?
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setNamePrivacy("REAL_NAME")}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  namePrivacy === "REAL_NAME"
                    ? "bg-indigo-50/80 border-indigo-400 ring-1 ring-indigo-400"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-slate-900">Real Name</span>
                  {namePrivacy === "REAL_NAME" && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Display your real name to all verified PES students on campus.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setNamePrivacy("USERNAME")}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  namePrivacy === "USERNAME"
                    ? "bg-indigo-50/80 border-indigo-400 ring-1 ring-indigo-400"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-slate-900">Username Only</span>
                  {namePrivacy === "USERNAME" && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Hide your real name completely. Students see @{username || "username"}. Verified status is kept.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setNamePrivacy("CONNECTIONS_ONLY")}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  namePrivacy === "CONNECTIONS_ONLY"
                    ? "bg-indigo-50/80 border-indigo-400 ring-1 ring-indigo-400"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-extrabold text-slate-900">Connections Only</span>
                  {namePrivacy === "CONNECTIONS_ONLY" && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Show @{username || "username"} publicly; reveal real name only to accepted connections.
                </p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bio (About You)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                placeholder="Tell other verified students about your technical projects, hobbies, and interests..."
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium placeholder:text-slate-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Avatar Accent Color</label>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="color"
                  value={avatarColor}
                  onChange={(e) => setAvatarColor(e.target.value)}
                  className="w-10 h-10 rounded-xl cursor-pointer border border-slate-200 p-0.5"
                />
                <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1.5 rounded-xl border border-slate-200">
                  {avatarColor}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interests & Passions Card with Levels, Custom Tags and Masking */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Interests & Passions
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Pick popular tags or create custom interests. Configure engagement and mask visibility by year or department.
              </p>
            </div>
          </div>

          {/* Custom Tag Input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customInterestInput}
              onChange={(e) => setCustomInterestInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomInterest();
                }
              }}
              placeholder="Type custom interest (e.g. Mechanical Keyboards, Formula 1, Japanese Anime)..."
              className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
            <button
              type="button"
              onClick={handleAddCustomInterest}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1.5 flex-shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tag</span>
            </button>
          </div>

          {/* Preset chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {PRESET_INTERESTS.map((name) => {
              const selected = interests.some((i) => i.name.toLowerCase() === name.toLowerCase());
              return (
                <button
                  type="button"
                  key={name}
                  onClick={() => toggleInterest(name)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all ${
                    selected
                      ? "bg-indigo-600 text-white font-bold shadow-sm shadow-indigo-200"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          {/* Configured Interests Details */}
          {interests.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                Active Interests ({interests.length}) — Configure Engagement & Audience
              </h3>

              <div className="space-y-2.5">
                {interests.map((item) => (
                  <div
                    key={item.name}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="font-extrabold text-slate-900 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeInterest(item.name)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 rounded"
                        title="Remove tag"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <span>{item.name}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Level Selector */}
                      <div className="flex items-center rounded-xl bg-white border border-slate-200 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => updateInterestLevel(item.name, 1)}
                          className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 ${
                            item.level === 1 ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "text-slate-500"
                          }`}
                          title="Curious: Exploring or beginner"
                        >
                          <Sprout className="w-3 h-3 text-emerald-600" />
                          Curious
                        </button>
                        <button
                          type="button"
                          onClick={() => updateInterestLevel(item.name, 2)}
                          className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 ${
                            item.level === 2 ? "bg-amber-50 text-amber-800 border border-amber-200" : "text-slate-500"
                          }`}
                          title="Active: Regularly involved"
                        >
                          <Flame className="w-3 h-3 text-amber-600" />
                          Active
                        </button>
                        <button
                          type="button"
                          onClick={() => updateInterestLevel(item.name, 3)}
                          className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 ${
                            item.level === 3 ? "bg-indigo-50 text-indigo-800 border border-indigo-200" : "text-slate-500"
                          }`}
                          title="Devoted: Deeply experienced"
                        >
                          <Star className="w-3 h-3 text-indigo-600" />
                          Devoted
                        </button>
                      </div>

                      {/* Multi-Criteria Audience Masking Popover */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveAudiencePopover(
                              activeAudiencePopover === item.name ? null : item.name
                            )
                          }
                          className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 hover:border-indigo-400 flex items-center gap-1 text-[11px]"
                        >
                          <Lock className="w-3 h-3 text-slate-500" />
                          <span className="truncate max-w-[120px]">
                            {getAudienceLabel(item)}
                          </span>
                          <ChevronDown className="w-3 h-3 text-slate-400" />
                        </button>

                        {activeAudiencePopover === item.name && (
                          <div className="absolute right-0 mt-1 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 z-50 text-xs space-y-2">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                              Who can see this interest?
                            </div>

                            {AUDIENCE_BASE_OPTIONS.map((opt) => (
                              <button
                                type="button"
                                key={opt.key}
                                onClick={() => {
                                  updateInterestAudience(
                                    item.name,
                                    opt.key,
                                    opt.key === "SPECIFIC_AUDIENCE" ? item.audienceYears : [],
                                    opt.key === "SPECIFIC_AUDIENCE" ? item.audienceSameDept : false
                                  );
                                  if (opt.key !== "SPECIFIC_AUDIENCE") setActiveAudiencePopover(null);
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-xl font-bold flex items-center justify-between transition-colors ${
                                  item.audience === opt.key
                                    ? "bg-indigo-50 text-indigo-900"
                                    : "hover:bg-slate-50 text-slate-700"
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <opt.icon className="w-3.5 h-3.5 text-slate-500" />
                                  <span>{opt.label}</span>
                                </span>
                                {item.audience === opt.key && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                              </button>
                            ))}

                            {/* Multi-Criteria: Specific Years + Same Department */}
                            {item.audience === "SPECIFIC_AUDIENCE" && (
                              <div className="pt-2 px-1 border-t border-slate-100 space-y-2.5">
                                <div>
                                  <div className="text-[10px] font-bold text-slate-500 mb-1.5">
                                    Visible to Academic Years (Select any):
                                  </div>
                                  <div className="grid grid-cols-4 gap-1">
                                    {["1", "2", "3", "4"].map((year) => {
                                      const isSelected = item.audienceYears.includes(year);
                                      return (
                                        <button
                                          type="button"
                                          key={year}
                                          onClick={() => {
                                            const nextYears = isSelected
                                              ? item.audienceYears.filter((y) => y !== year)
                                              : [...item.audienceYears, year];
                                            updateInterestAudience(
                                              item.name,
                                              "SPECIFIC_AUDIENCE",
                                              nextYears,
                                              item.audienceSameDept
                                            );
                                          }}
                                          className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                                            isSelected
                                              ? "bg-indigo-600 text-white shadow-sm"
                                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                          }`}
                                        >
                                          Year {year}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateInterestAudience(
                                        item.name,
                                        "SPECIFIC_AUDIENCE",
                                        item.audienceYears,
                                        !item.audienceSameDept
                                      );
                                    }}
                                    className={`w-full py-1.5 px-2.5 rounded-xl text-[10px] font-bold border flex items-center justify-between transition-all ${
                                      item.audienceSameDept
                                        ? "bg-indigo-50 border-indigo-300 text-indigo-900"
                                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <Shield className="w-3.5 h-3.5 text-slate-500" />
                                      <span>Same Department Only ({user?.department || "Dept"})</span>
                                    </span>
                                    {item.audienceSameDept && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Skills & Proficiencies Card with Levels, Custom Tags and Masking */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-600" />
                Skills & Proficiencies
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Technical, artistic, and soft skills for hackathons, club recruitments, and collaborative projects.
              </p>
            </div>
          </div>

          {/* Custom Skill Input */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customSkillInput}
              onChange={(e) => setCustomSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomSkill();
                }
              }}
              placeholder="Type custom skill (e.g. Docker, Unreal Engine 5, Next.js, 3D Rigging)..."
              className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
            <button
              type="button"
              onClick={handleAddCustomSkill}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1.5 flex-shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tag</span>
            </button>
          </div>

          {/* Preset chips */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {PRESET_SKILLS.map((name) => {
              const selected = skills.some((s) => s.name.toLowerCase() === name.toLowerCase());
              return (
                <button
                  type="button"
                  key={name}
                  onClick={() => toggleSkill(name)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all ${
                    selected
                      ? "bg-indigo-600 text-white font-bold shadow-sm shadow-indigo-200"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>

          {/* Configured Skills Details */}
          {skills.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                Configured Skills ({skills.length})
              </h3>

              <div className="space-y-2.5">
                {skills.map((item) => (
                  <div
                    key={item.name}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="font-extrabold text-slate-900 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeSkill(item.name)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-0.5 rounded"
                        title="Remove tag"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <span>{item.name}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Skill Level */}
                      <div className="flex items-center rounded-xl bg-white border border-slate-200 p-0.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => updateSkillLevel(item.name, 1)}
                          className={`px-2 py-1 rounded-lg font-bold ${
                            item.level === 1 ? "bg-slate-100 text-slate-800" : "text-slate-400"
                          }`}
                        >
                          Beginner
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSkillLevel(item.name, 2)}
                          className={`px-2 py-1 rounded-lg font-bold ${
                            item.level === 2 ? "bg-indigo-50 text-indigo-800" : "text-slate-400"
                          }`}
                        >
                          Intermediate
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSkillLevel(item.name, 3)}
                          className={`px-2 py-1 rounded-lg font-bold ${
                            item.level === 3 ? "bg-indigo-600 text-white" : "text-slate-400"
                          }`}
                        >
                          Advanced
                        </button>
                      </div>

                      {/* Skill Audience */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveAudiencePopover(
                              activeAudiencePopover === `skill-${item.name}` ? null : `skill-${item.name}`
                            )
                          }
                          className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 hover:border-indigo-400 flex items-center gap-1 text-[11px]"
                        >
                          <Lock className="w-3 h-3 text-slate-500" />
                          <span className="truncate max-w-[120px]">
                            {getAudienceLabel(item)}
                          </span>
                          <ChevronDown className="w-3 h-3 text-slate-400" />
                        </button>

                        {activeAudiencePopover === `skill-${item.name}` && (
                          <div className="absolute right-0 mt-1 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-2.5 z-50 text-xs space-y-2">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                              Who can see this skill?
                            </div>

                            {AUDIENCE_BASE_OPTIONS.map((opt) => (
                              <button
                                type="button"
                                key={opt.key}
                                onClick={() => {
                                  updateSkillAudience(
                                    item.name,
                                    opt.key,
                                    opt.key === "SPECIFIC_AUDIENCE" ? item.audienceYears : [],
                                    opt.key === "SPECIFIC_AUDIENCE" ? item.audienceSameDept : false
                                  );
                                  if (opt.key !== "SPECIFIC_AUDIENCE") setActiveAudiencePopover(null);
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-xl font-bold flex items-center justify-between transition-colors ${
                                  item.audience === opt.key
                                    ? "bg-indigo-50 text-indigo-900"
                                    : "hover:bg-slate-50 text-slate-700"
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <opt.icon className="w-3.5 h-3.5 text-slate-500" />
                                  <span>{opt.label}</span>
                                </span>
                                {item.audience === opt.key && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                              </button>
                            ))}

                            {/* Multi-Criteria: Specific Years + Same Department */}
                            {item.audience === "SPECIFIC_AUDIENCE" && (
                              <div className="pt-2 px-1 border-t border-slate-100 space-y-2.5">
                                <div>
                                  <div className="text-[10px] font-bold text-slate-500 mb-1.5">
                                    Visible to Academic Years (Select any):
                                  </div>
                                  <div className="grid grid-cols-4 gap-1">
                                    {["1", "2", "3", "4"].map((year) => {
                                      const isSelected = item.audienceYears.includes(year);
                                      return (
                                        <button
                                          type="button"
                                          key={year}
                                          onClick={() => {
                                            const nextYears = isSelected
                                              ? item.audienceYears.filter((y) => y !== year)
                                              : [...item.audienceYears, year];
                                            updateSkillAudience(
                                              item.name,
                                              "SPECIFIC_AUDIENCE",
                                              nextYears,
                                              item.audienceSameDept
                                            );
                                          }}
                                          className={`py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                                            isSelected
                                              ? "bg-indigo-600 text-white shadow-sm"
                                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                          }`}
                                        >
                                          Year {year}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>

                                <div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      updateSkillAudience(
                                        item.name,
                                        "SPECIFIC_AUDIENCE",
                                        item.audienceYears,
                                        !item.audienceSameDept
                                      );
                                    }}
                                    className={`w-full py-1.5 px-2.5 rounded-xl text-[10px] font-bold border flex items-center justify-between transition-all ${
                                      item.audienceSameDept
                                        ? "bg-indigo-50 border-indigo-300 text-indigo-900"
                                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    <span className="flex items-center gap-1.5">
                                      <Shield className="w-3.5 h-3.5 text-slate-500" />
                                      <span>Same Department Only ({user?.department || "Dept"})</span>
                                    </span>
                                    {item.audienceSameDept && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Goals / Looking For Card */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-indigo-600" />
            What are you looking for on campus?
          </h2>
          <p className="text-[11px] text-slate-500">
            Helps the matchmaking engine connect you with students with complementary intents.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            {GOAL_OPTIONS.map((g) => {
              const active = lookingFor.includes(g.key);
              return (
                <button
                  type="button"
                  key={g.key}
                  onClick={() => toggleGoal(g.key)}
                  className={`p-3 rounded-2xl border text-xs font-bold text-left transition-all ${
                    active
                      ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-sm"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{g.label}</span>
                    {active && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Row */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl border border-slate-200 font-bold text-xs text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-200 transition-all disabled:opacity-50"
          >
            {saving ? "Saving Changes..." : "Save Profile & Privacy"}
          </button>
        </div>
      </form>
    </div>
  );
};
