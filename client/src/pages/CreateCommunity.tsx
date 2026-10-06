import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Users,
  Sparkles,
  Layers,
  Globe,
  Lock,
  EyeOff,
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";

export const CreateCommunity: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [accentColor, setAccentColor] = useState("#6366f1");
  const [coverUrl, setCoverUrl] = useState("");
  const [coverType, setCoverType] = useState<"image" | "gif" | "video">("image");
  const [cardStyle, setCardStyle] = useState<"banner" | "glass" | "gradient" | "classic">("banner");
  const [visibility, setVisibility] = useState<"PUBLIC" | "PRIVATE" | "HIDDEN">("PUBLIC");
  const [joinQuestion, setJoinQuestion] = useState("");
  const [rules, setRules] = useState<string[]>(["Be respectful to fellow students"]);
  const [newRule, setNewRule] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slug || slug === name.toLowerCase().replace(/[^a-z0-9]/g, "-")) {
      setSlug(val.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").slice(0, 30));
    }
  };

  const addRule = () => {
    if (newRule.trim()) {
      setRules([...rules, newRule.trim()]);
      setNewRule("");
    }
  };

  const removeRule = (idx: number) => {
    setRules(rules.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api("/communities", {
        method: "POST",
        body: JSON.stringify({
          name,
          slug,
          description,
          accentColor,
          coverUrl: coverUrl || null,
          coverType,
          cardStyle,
          visibility,
          rules,
          joinQuestion: joinQuestion || null,
          tags: [name.split(" ")[0]],
        }),
      });
      alert("Community created successfully!");
      navigate(`/c/${created.slug}`);
    } catch (err: any) {
      alert(err?.message || "Failed to create community");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/communities")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Communities
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Start a Campus Community
            </h1>
            <p className="text-xs text-slate-500">
              Create an interest circle or student squad. Membership is approval-gated to prevent spam.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Community Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Competitive Programming PES / Rustaceans"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">URL Identifier (Slug)</label>
                <div className="flex items-center text-xs text-slate-400 font-mono bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                  <span>/c/</span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    className="flex-1 bg-transparent border-none text-slate-900 focus:outline-none font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this group about? Who should join?"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Visual Customization Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Card Styling & Media Customization
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-8 h-8 rounded-lg cursor-pointer border border-slate-200 p-0.5"
                  />
                  <span className="font-mono text-slate-600">{accentColor}</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Card Presentation Style</label>
                <select
                  value={cardStyle}
                  onChange={(e) => setCardStyle(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                >
                  <option value="banner">Banner (Hero Image)</option>
                  <option value="glass">Glass (Translucent Accent)</option>
                  <option value="gradient">Gradient Ambient</option>
                  <option value="classic">Classic Minimal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Cover Media URL (Image / GIF)</label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Media Type</label>
                <select
                  value={coverType}
                  onChange={(e) => setCoverType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                >
                  <option value="image">Still Image</option>
                  <option value="gif">Animated GIF</option>
                  <option value="video">MP4 Loop</option>
                </select>
              </div>
            </div>
          </div>

          {/* Privacy & Gating Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-indigo-600" />
              Visibility & Membership Approval
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "PUBLIC", label: "Public", desc: "Listed in directory. Approval required." },
                { key: "PRIVATE", label: "Private", desc: "Cover listed. Posts hidden until approved." },
                { key: "HIDDEN", label: "Hidden", desc: "Unlisted. Invite only." },
              ].map((v) => (
                <button
                  type="button"
                  key={v.key}
                  onClick={() => setVisibility(v.key as any)}
                  className={`p-3 rounded-2xl border text-left transition-all ${
                    visibility === v.key
                      ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-sm"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <div className="font-extrabold">{v.label}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{v.desc}</div>
                </button>
              ))}
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Custom Join Question (Answered by applicant)
              </label>
              <input
                type="text"
                value={joinQuestion}
                onChange={(e) => setJoinQuestion(e.target.value)}
                placeholder="e.g. What tools or languages do you regularly code in?"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            {/* Rules */}
            <div className="space-y-2">
              <label className="block font-bold text-slate-700">Community Rules</label>
              <div className="space-y-1.5">
                {rules.map((r, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <span>{r}</span>
                    <button
                      type="button"
                      onClick={() => removeRule(idx)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  placeholder="Add a new guideline..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none text-xs"
                />
                <button
                  type="button"
                  onClick={addRule}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-xs"
                >
                  Add Rule
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-200 disabled:opacity-50"
            >
              {submitting ? "Creating..." : "Create Community"}
            </button>
          </div>
        </form>

        {/* Live Preview Column */}
        <div className="md:col-span-2 space-y-3">
          <div className="sticky top-24 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Live Directory Card Preview
            </h3>

            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-md flex flex-col justify-between">
              {/* Cover preview */}
              <div
                className="h-32 w-full relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${accentColor} 0%, #0f172a 100%)`,
                }}
              >
                {coverUrl && (
                  <img src={coverUrl} alt="Preview" className="w-full h-full object-cover opacity-40" />
                )}
                <div className="absolute top-3 right-3">
                  <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                    {visibility}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {name || "Community Title"}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {description || "Community purpose and discussion topics will display here."}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-semibold">1 member</span>
                  <span className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-extrabold text-[11px] shadow-sm">
                    Request to Join
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
