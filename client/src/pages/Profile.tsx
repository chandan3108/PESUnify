import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import { ConnectModal } from "../components/ConnectModal.js";
import { ReportModal } from "../components/ReportModal.js";
import {
  ShieldCheck,
  Sparkles,
  Lock,
  MessageSquare,
  UserPlus,
  Check,
  AlertTriangle,
  ExternalLink,
  Ban,
  Trophy,
  Users,
} from "lucide-react";

export const Profile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConnect, setShowConnect] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const loadProfile = () => {
    if (!id) return;
    setLoading(true);
    api(`/users/${id}`)
      .then(setData)
      .catch((err) => {
        alert(err?.message || "User not found");
        navigate("/");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, [id]);

  const handleBlock = async () => {
    if (!window.confirm("Block this student? They will not be able to message you or see you anywhere.")) return;
    try {
      await api(`/blocks/${id}`, { method: "POST" });
      alert("Student blocked");
      navigate("/");
    } catch (err: any) {
      alert(err?.message || "Failed to block");
    }
  };

  const handleAcceptConnection = async () => {
    if (!data?.connectionId) return;
    try {
      const res = await api(`/connections/${data.connectionId}/accept`, { method: "POST" });
      if (res.roomId) navigate(`/chat/${res.roomId}`);
      else loadProfile();
    } catch (err: any) {
      alert(err?.message || "Failed to accept");
    }
  };

  const handleStartChat = async () => {
    try {
      const res = await api(`/chat/dm/${id}`, { method: "POST" });
      navigate(`/chat/${res.roomId}`);
    } catch (err: any) {
      alert(err?.message || "Could not open chat");
    }
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading student profile...</div>;
  }

  const { profile, match, connection, stats } = data;
  const isMe = currentUser?.id === profile.id;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Decorative Top Accent */}
        <div
          className="h-28 w-full"
          style={{
            background: `linear-gradient(135deg, ${profile.avatarColor || "#6366f1"} 0%, #1e1b4b 100%)`,
          }}
        />

        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-4">
            {/* Avatar */}
            <div className="flex items-end gap-4">
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center text-white text-3xl font-extrabold shadow-xl border-4 border-white"
                style={{ backgroundColor: profile.avatarColor || "#6366f1" }}
              >
                {profile.name[0]}
              </div>
              <div className="mb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900">{profile.name}</h1>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold mt-0.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified PES Student</span>
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  {profile.department} • Semester {profile.semester} • {profile.campus} Campus
                </div>
              </div>
            </div>

            {/* Match percentage badge (if not self) */}
            {!isMe && match && (
              <div className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <div>
                  <div className="text-xs font-black text-indigo-900">{match.score}% Connection Match</div>
                  <div className="text-[10px] text-indigo-600 font-semibold">
                    {match.reasons[0] || "Shared campus interests"}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bio */}
          {profile.bio && (
            <p className="text-sm text-slate-700 leading-relaxed max-w-2xl mt-2 mb-4">
              {profile.bio}
            </p>
          )}

          {/* Contributions & Collaborations Counters */}
          <div className="flex items-center gap-6 py-3 border-y border-slate-100 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>{stats?.contributions || 0} Contributions</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-slate-700">
              <Users className="w-4 h-4 text-teal-500" />
              <span>{stats?.collaborations || 0} Collaborations</span>
            </div>
          </div>

          {/* Action Row */}
          {!isMe && (
            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {connection === "CONNECTED" ? (
                  <>
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                      <Check className="w-4 h-4 text-emerald-600" />
                      Connected
                    </span>
                    <button
                      onClick={handleStartChat}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Open Chat
                    </button>
                  </>
                ) : connection === "PENDING_OUT" ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">
                    Request Pending
                  </span>
                ) : connection === "PENDING_IN" ? (
                  <button
                    onClick={handleAcceptConnection}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md"
                  >
                    <Check className="w-4 h-4" />
                    Accept Request
                  </button>
                ) : (
                  <button
                    onClick={() => setShowConnect(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    Send Connection Request
                  </button>
                )}
              </div>

              {/* Anti-creep & Safety Controls */}
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setShowReport(true)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                  title="Report user"
                >
                  <AlertTriangle className="w-4 h-4" />
                </button>
                <button
                  onClick={handleBlock}
                  className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                  title="Block user"
                >
                  <Ban className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interests & Skills Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Interests */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Interests & Passions
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.interests?.map((i: any) => (
              <span
                key={i.name}
                className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl font-medium"
              >
                <span>{i.emoji}</span>
                <span>{i.name}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Skills & Proficiencies
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills?.map((s: any) => (
              <span
                key={s.name}
                className="text-xs bg-indigo-50 text-indigo-800 border border-indigo-100 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1"
              >
                <span>{s.name}</span>
                <span className="text-[10px] text-indigo-400">
                  {s.level === 3 ? "★ Adv" : s.level === 2 ? "• Mid" : ""}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* PRIVATE CONTACT INFORMATION CARD (Feature #14) */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <span>Continue Conversation Outside Campus</span>
          </h3>
          {profile.contactsLocked && (
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-600" />
              Locked until Connected
            </span>
          )}
        </div>

        {profile.contactsLocked ? (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-3">
            <Lock className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800">Direct contact handles are protected.</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {profile.name.split(" ")[0]} has enabled external contact handles (Discord / Instagram / LinkedIn), but they are only revealed to accepted connections to prevent unsolicited harassment.
              </p>
            </div>
          </div>
        ) : profile.contacts ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {profile.contacts.github && (
              <a
                href={profile.contacts.github}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-400 font-bold text-slate-800 flex items-center justify-between"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            )}
            {profile.contacts.discord && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-slate-800">
                <span className="text-[10px] text-slate-400 block font-normal">Discord:</span>
                <span>{profile.contacts.discord}</span>
              </div>
            )}
            {profile.contacts.linkedin && (
              <a
                href={profile.contacts.linkedin}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-indigo-400 font-bold text-indigo-700 flex items-center justify-between"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            )}
            {profile.contacts.instagram && (
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-bold text-pink-700">
                <span className="text-[10px] text-slate-400 block font-normal">Instagram:</span>
                <span>@{profile.contacts.instagram}</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No external links shared.</p>
        )}
      </div>

      {/* Modals */}
      {showConnect && (
        <ConnectModal
          userId={profile.id}
          userName={profile.name}
          onClose={() => setShowConnect(false)}
          onSuccess={() => {
            setShowConnect(false);
            loadProfile();
          }}
        />
      )}

      {showReport && (
        <ReportModal
          targetUserId={profile.id}
          targetUserName={profile.name}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
};
