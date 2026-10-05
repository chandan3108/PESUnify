import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  Shield,
  Lock,
  Eye,
  Globe,
  Ban,
  Check,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

export const Settings: React.FC = () => {
  const { user, refreshUser } = useAuth();

  const [visibility, setVisibility] = useState("VERIFIED");
  const [safeMode, setSafeMode] = useState(false);
  const [crossCampus, setCrossCampus] = useState(true);

  // Social Links
  const [github, setGithub] = useState("");
  const [discord, setDiscord] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [instagram, setInstagram] = useState("");

  const [blockedUsers, setBlockedUsers] = useState<any[]>([]);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setVisibility(user.visibility || "VERIFIED");
      setSafeMode(user.safeMode || false);
      setCrossCampus(user.crossCampus ?? true);
      if (user.contactLinks) {
        setGithub(user.contactLinks.github || "");
        setDiscord(user.contactLinks.discord || "");
        setLinkedin(user.contactLinks.linkedin || "");
        setInstagram(user.contactLinks.instagram || "");
      }
    }

    api("/blocks").then(setBlockedUsers).catch(() => {});
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    try {
      await api("/me/privacy", {
        method: "PUT",
        body: JSON.stringify({
          visibility,
          safeMode,
          crossCampus,
          contactLinks: {
            github: github.trim(),
            discord: discord.trim(),
            linkedin: linkedin.trim(),
            instagram: instagram.trim(),
          },
        }),
      });
      await refreshUser();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err?.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  const handleUnblock = async (blockedId: string) => {
    try {
      await api(`/blocks/${blockedId}`, { method: "DELETE" });
      setBlockedUsers((prev) => prev.filter((b) => b.id !== blockedId));
    } catch (err: any) {
      alert(err?.message || "Failed to unblock");
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Privacy & Campus Networking Preferences
        </h1>
        <p className="text-xs text-slate-500">
          Control who can discover you and manage how your external contact handles are shared.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* PRIVACY-FIRST PROFILE VISIBILITY (Feature #13) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Profile Visibility Level</h2>
          </div>

          <div className="space-y-2 text-xs">
            {[
              {
                id: "VERIFIED",
                title: "Public to Verified Students (Recommended)",
                desc: "Visible in peer recommendations and search for students on PES campuses.",
              },
              {
                id: "COMMUNITIES",
                title: "Shared Communities Only",
                desc: "Only students who share at least one mutual community can see your profile.",
              },
              {
                id: "CONNECTIONS",
                title: "Connections Only",
                desc: "Only students with an accepted connection can view your profile details.",
              },
              {
                id: "PRIVATE",
                title: "Strictly Private",
                desc: "Hidden from recommendation carousels and public discovery.",
              },
            ].map((opt) => (
              <label
                key={opt.id}
                className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  visibility === opt.id
                    ? "border-indigo-600 bg-indigo-50/50 text-indigo-950 font-semibold"
                    : "border-slate-200 hover:bg-slate-50 text-slate-700"
                }`}
              >
                <input
                  type="radio"
                  name="visibility"
                  value={opt.id}
                  checked={visibility === opt.id}
                  onChange={(e) => setVisibility(e.target.value)}
                  className="mt-0.5 text-indigo-600"
                />
                <div>
                  <div className="font-bold">{opt.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* SAFE MODE & CROSS-CAMPUS TOGGLES (Feature #38, #39) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Campus Safety Guardrails</h2>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-start justify-between gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800">Anti-Harassment Safe Mode</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  When enabled, only students in your mutual communities can send you connection requests. Prevents cold unsolicited requests.
                </div>
              </div>
              <input
                type="checkbox"
                checked={safeMode}
                onChange={(e) => setSafeMode(e.target.checked)}
                className="w-5 h-5 rounded text-indigo-600 mt-1"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 cursor-pointer">
              <div>
                <div className="font-bold text-slate-800">Cross-Campus Discovery</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Allow matchmaking with students across both Ring Road (RR) and Electronic City (EC) campuses.
                </div>
              </div>
              <input
                type="checkbox"
                checked={crossCampus}
                onChange={(e) => setCrossCampus(e.target.checked)}
                className="w-5 h-5 rounded text-indigo-600 mt-1"
              />
            </label>
          </div>
        </div>

        {/* EXTERNAL CONTACT CHANNELS (Feature #14) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-amber-600" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">Protected External Contact Handles</h2>
              <p className="text-[11px] text-slate-500">
                These links are locked 🔒 on your public profile and revealed <strong>strictly to accepted connections</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-slate-700 font-bold mb-1">GitHub Profile Link</label>
              <input
                type="url"
                placeholder="https://github.com/yourhandle"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Discord Tag</label>
              <input
                type="text"
                placeholder="username#1234"
                value={discord}
                onChange={(e) => setDiscord(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">LinkedIn URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Instagram Handle</label>
              <input
                type="text"
                placeholder="username (without @)"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-between">
          {saved && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Check className="w-4 h-4" /> Preferences updated successfully!
            </span>
          )}
          <div className="ml-auto">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200"
            >
              {saving ? "Saving..." : "Save Preferences"}
            </button>
          </div>
        </div>
      </form>

      {/* BLOCKED STUDENTS (Feature #37) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Ban className="w-4 h-4 text-rose-600" />
          <span>Blocked Accounts ({blockedUsers.length})</span>
        </h2>
        <p className="text-xs text-slate-500">
          Blocked students cannot view your profile, message you, or match with you.
        </p>

        {blockedUsers.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">No blocked students.</p>
        ) : (
          <div className="divide-y divide-slate-100 text-xs">
            {blockedUsers.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between">
                <span className="font-bold text-slate-800">{b.name}</span>
                <button
                  type="button"
                  onClick={() => handleUnblock(b.id)}
                  className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px]"
                >
                  Unblock
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
