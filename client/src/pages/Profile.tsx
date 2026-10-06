import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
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
  Edit3,
  Plus,
  Flame,
  Star,
  Sprout,
  Play,
  FileText,
  X,
  Layers,
  Code,
  Palette,
  Camera,
  Film,
  Globe,
  Upload,
} from "lucide-react";

export const Profile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showConnect, setShowConnect] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [activeMediaItem, setActiveMediaItem] = useState<any | null>(null);
  const [showAddShowcase, setShowAddShowcase] = useState(false);

  // New showcase item form state
  const [showcaseTitle, setShowcaseTitle] = useState("");
  const [showcaseCategory, setShowcaseCategory] = useState("CODE");
  const [showcaseDescription, setShowcaseDescription] = useState("");
  const [showcaseRole, setShowcaseRole] = useState("");
  const [showcaseSkills, setShowcaseSkills] = useState("");
  const [showcaseMediaUrl, setShowcaseMediaUrl] = useState("");
  const [showcaseMediaType, setShowcaseMediaType] = useState("image");
  const [showcaseExternalUrl, setShowcaseExternalUrl] = useState("");
  const [showcaseVisibility, setShowcaseVisibility] = useState("EVERYONE");
  const [creatingShowcase, setCreatingShowcase] = useState(false);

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

  const handleCreateShowcase = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingShowcase(true);
    try {
      const skillsArray = showcaseSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await api("/me/showcase", {
        method: "POST",
        body: JSON.stringify({
          title: showcaseTitle,
          category: showcaseCategory,
          description: showcaseDescription,
          role: showcaseRole || null,
          skills: skillsArray,
          mediaUrl: showcaseMediaUrl || null,
          mediaType: showcaseMediaType,
          externalUrl: showcaseExternalUrl || null,
          visibility: showcaseVisibility,
        }),
      });

      setShowAddShowcase(false);
      setShowcaseTitle("");
      setShowcaseDescription("");
      setShowcaseRole("");
      setShowcaseSkills("");
      setShowcaseMediaUrl("");
      setShowcaseExternalUrl("");
      loadProfile();
    } catch (err: any) {
      alert(err?.message || "Failed to add showcase item");
    } finally {
      setCreatingShowcase(false);
    }
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading student profile...</div>;
  }

  const { profile, match, connection, stats } = data;
  const isMe = currentUser?.id === profile.id;

  const categoryIcons: Record<string, any> = {
    ANIMATION: Film,
    VIDEO: Film,
    DESIGN: Palette,
    ILLUSTRATION: Palette,
    PHOTOGRAPHY: Camera,
    CODE: Code,
    MUSIC: Layers,
    OTHER: FileText,
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Top Banner & Header Card (Zero dark-on-dark text overlap) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Banner with clean gradient */}
        <div
          className="h-32 w-full relative"
          style={{
            background: `linear-gradient(135deg, ${profile.avatarColor || "#6366f1"} 0%, #0f172a 100%)`,
          }}
        >
          {isMe && (
            <Link
              to="/profile/edit"
              className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md text-white text-xs font-bold border border-white/20 transition-all shadow-sm"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Profile & Skills
            </Link>
          )}
        </div>

        {/* Profile Details Container — Solid white card background, no text overlap */}
        <div className="px-6 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
            {/* Avatar overlapping banner cleanly */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div
                className="w-24 h-24 rounded-2xl flex items-center justify-center text-white text-3xl font-extrabold shadow-xl border-4 border-white flex-shrink-0 -mt-12 relative z-10 bg-slate-900"
                style={{ backgroundColor: profile.avatarColor || "#6366f1" }}
              >
                {profile.name[0] === "@" ? (profile.name[1] || "@").toUpperCase() : profile.name[0]}
              </div>

              {/* Name & Academic Credentials (Cleanly placed on solid white card surface) */}
              <div className="pt-2 sm:pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{profile.name}</h1>
                  {profile.username && (
                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 border border-slate-200/80 px-2 py-0.5 rounded-lg">
                      @{profile.username}
                    </span>
                  )}
                  {profile.isPseudonymous && (
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                      Pseudonymous Mode
                    </span>
                  )}
                  {isMe && profile.namePrivacy && (
                    <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                      {profile.namePrivacy === "REAL_NAME"
                        ? "Real Name Public"
                        : profile.namePrivacy === "USERNAME"
                        ? "Username Mode"
                        : "Connections Only"}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-bold mt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified PES Student</span>
                </div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  {profile.department} Department • Semester {profile.semester} • {profile.campus} Campus
                </div>
              </div>
            </div>

            {/* Match percentage badge (if not self) */}
            {!isMe && match && (
              <div className="p-2.5 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center gap-2.5 self-start sm:self-end">
                <Sparkles className="w-5 h-5 text-indigo-600 flex-shrink-0" />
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
            <p className="text-sm text-slate-700 leading-relaxed max-w-3xl mt-3 mb-4">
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

              {/* Moderation & Safety Controls */}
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

      {/* PORTFOLIO & WORK SHOWCASE SECTION */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Technical & Creative Showcase
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Portfolio items, animations, code repositories, and work showcased for club recruitments and teammates.
            </p>
          </div>
          {isMe && (
            <button
              onClick={() => setShowAddShowcase(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Project
            </button>
          )}
        </div>

        {profile.showcase && profile.showcase.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {profile.showcase.map((item: any) => {
              const Icon = categoryIcons[item.category] || FileText;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50/50 hover:shadow-md transition-all flex flex-col group"
                >
                  {/* Thumbnail / Media Header */}
                  <div
                    onClick={() => setActiveMediaItem(item)}
                    className="h-40 w-full bg-slate-900 relative cursor-pointer overflow-hidden flex items-center justify-center"
                  >
                    {item.mediaUrl ? (
                      item.mediaType === "video" ? (
                        <div className="w-full h-full relative">
                          <video
                            src={item.mediaUrl}
                            className="w-full h-full object-cover opacity-80"
                            muted
                            playsInline
                          />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/10 transition-colors">
                            <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center text-slate-900 shadow-lg">
                              <Play className="w-4 h-4 ml-0.5 fill-current" />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <img
                          src={item.mediaUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )
                    ) : (
                      <div className="text-slate-400 flex flex-col items-center gap-1.5">
                        <Icon className="w-8 h-8 opacity-60" />
                        <span className="text-[11px] font-bold">View Details</span>
                      </div>
                    )}

                    <div className="absolute top-2.5 left-2.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                        <Icon className="w-3 h-3" />
                        {item.category}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">{item.title}</h3>
                      {item.role && (
                        <div className="text-[11px] font-semibold text-indigo-600 mt-0.5">
                          {item.role}
                        </div>
                      )}
                      <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {(item.skills || []).slice(0, 3).map((s: string) => (
                          <span
                            key={s}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600"
                          >
                            {s}
                          </span>
                        ))}
                      </div>

                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                          title="Open Link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-8 text-center border-2 border-dashed border-slate-200 rounded-2xl">
            <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">No showcase projects published yet.</p>
            {isMe && (
              <button
                onClick={() => setShowAddShowcase(true)}
                className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Your First Project
              </button>
            )}
          </div>
        )}
      </div>

      {/* Interests & Skills Cards (With Outline Badges & Levels, No Emojis) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Interests */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            Interests & Passions
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.interests?.map((i: any) => {
              const level = i.level || 1;
              return (
                <span
                  key={i.name}
                  className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200/90 text-slate-800 px-3 py-1.5 rounded-xl font-bold"
                >
                  {level === 3 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-indigo-600 font-extrabold bg-indigo-50 px-1.5 py-0.5 rounded-md border border-indigo-200">
                      <Star className="w-2.5 h-2.5" /> Devoted
                    </span>
                  ) : level === 2 ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-amber-600 font-extrabold bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                      <Flame className="w-2.5 h-2.5" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-extrabold bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200">
                      <Sprout className="w-2.5 h-2.5" /> Curious
                    </span>
                  )}
                  <span>{i.name}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Code className="w-4 h-4 text-indigo-600" />
            Skills & Proficiencies
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.skills?.map((s: any) => (
              <span
                key={s.name}
                className="text-xs bg-indigo-50/60 text-indigo-900 border border-indigo-200/80 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5"
              >
                <span>{s.name}</span>
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-white text-indigo-600 border border-indigo-100">
                  {s.level === 3 ? "Advanced" : s.level === 2 ? "Intermediate" : "Beginner"}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Campus Communities Joined */}
      {profile.communities && profile.communities.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4 h-4 text-indigo-600" />
            Communities & Squads
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {profile.communities.map((c: any) => (
              <Link
                key={c.id}
                to={`/c/${c.slug}`}
                className="inline-flex items-center gap-2 p-2.5 pr-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 transition-colors"
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px]">
                  {c.name[0]}
                </div>
                <span>{c.name}</span>
                {c.role && c.role !== "MEMBER" && (
                  <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                    {c.role}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* PRIVATE CONTACT INFORMATION CARD */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="w-4 h-4 text-indigo-600" />
            Direct Contact & Social Handles
          </h3>
          {profile.contactsLocked && (
            <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Lock className="w-3 h-3 text-amber-600" />
              Locked until Connected
            </span>
          )}
        </div>

        {profile.contactsLocked ? (
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-3">
            <Lock className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-800">Handles protected by safe connection gates.</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {profile.name.split(" ")[0]} has enabled external contact handles, but they are revealed only after an accepted mutual connection.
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
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-400 font-bold text-slate-800 flex items-center justify-between"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            )}
            {profile.contacts.discord && (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 font-bold text-slate-800">
                <span className="text-[10px] text-slate-400 block font-normal">Discord:</span>
                <span>{profile.contacts.discord}</span>
              </div>
            )}
            {profile.contacts.linkedin && (
              <a
                href={profile.contacts.linkedin}
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-400 font-bold text-indigo-700 flex items-center justify-between"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            )}
            {profile.contacts.instagram && (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 font-bold text-pink-700">
                <span className="text-[10px] text-slate-400 block font-normal">Instagram:</span>
                <span>@{profile.contacts.instagram}</span>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No external links configured.</p>
        )}
      </div>

      {/* Lightbox / Media Viewer Modal */}
      {activeMediaItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative animate-in zoom-in-95">
            <button
              onClick={() => setActiveMediaItem(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {activeMediaItem.mediaUrl && (
              <div className="bg-black w-full max-h-96 flex items-center justify-center">
                {activeMediaItem.mediaType === "video" ? (
                  <video
                    src={activeMediaItem.mediaUrl}
                    controls
                    autoPlay
                    className="max-h-96 w-full object-contain"
                  />
                ) : (
                  <img
                    src={activeMediaItem.mediaUrl}
                    alt={activeMediaItem.title}
                    className="max-h-96 w-full object-contain"
                  />
                )}
              </div>
            )}

            <div className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
                  {activeMediaItem.category}
                </span>
                {activeMediaItem.externalUrl && (
                  <a
                    href={activeMediaItem.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    <span>Open External Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              <h3 className="text-lg font-extrabold text-slate-900">{activeMediaItem.title}</h3>
              {activeMediaItem.role && (
                <div className="text-xs font-bold text-slate-500">Role: {activeMediaItem.role}</div>
              )}
              <p className="text-xs text-slate-700 leading-relaxed">{activeMediaItem.description}</p>

              <div className="flex flex-wrap gap-1.5 pt-2">
                {(activeMediaItem.skills || []).map((s: string) => (
                  <span
                    key={s}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Project to Showcase Modal */}
      {showAddShowcase && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                Add Project to Showcase
              </h2>
              <button
                onClick={() => setShowAddShowcase(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateShowcase} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Project Title</label>
                <input
                  type="text"
                  value={showcaseTitle}
                  onChange={(e) => setShowcaseTitle(e.target.value)}
                  placeholder="e.g. 3D Hard Surface Mech / AI Agent Hackathon Project"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={showcaseCategory}
                    onChange={(e) => setShowcaseCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                  >
                    <option value="CODE">Code & Software</option>
                    <option value="ANIMATION">3D Animation</option>
                    <option value="VIDEO">Video Editing</option>
                    <option value="DESIGN">UI/UX & Design</option>
                    <option value="PHOTOGRAPHY">Photography</option>
                    <option value="MUSIC">Music & Audio</option>
                    <option value="OTHER">Other Project</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Your Role</label>
                  <input
                    type="text"
                    value={showcaseRole}
                    onChange={(e) => setShowcaseRole(e.target.value)}
                    placeholder="e.g. Lead Animator / Fullstack"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  value={showcaseDescription}
                  onChange={(e) => setShowcaseDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe your architecture, tools used, and problem solved..."
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Skills Used (comma-separated)</label>
                <input
                  type="text"
                  value={showcaseSkills}
                  onChange={(e) => setShowcaseSkills(e.target.value)}
                  placeholder="Blender, C++, OpenGL, Figma..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Media URL (Image / Video)</label>
                  <input
                    type="url"
                    value={showcaseMediaUrl}
                    onChange={(e) => setShowcaseMediaUrl(e.target.value)}
                    placeholder="https://... (image or mp4)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Media Type</label>
                  <select
                    value={showcaseMediaType}
                    onChange={(e) => setShowcaseMediaType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                  >
                    <option value="image">Image / Graphic</option>
                    <option value="video">MP4 Video Loop</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">External Link (GitHub / YouTube / Behance)</label>
                <input
                  type="url"
                  value={showcaseExternalUrl}
                  onChange={(e) => setShowcaseExternalUrl(e.target.value)}
                  placeholder="https://github.com/your-repo"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddShowcase(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingShowcase}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-md shadow-indigo-200 disabled:opacity-50"
                >
                  {creatingShowcase ? "Publishing..." : "Add to Showcase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Existing Connect and Report Modals */}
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
