import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Award,
  ShieldCheck,
  Users,
  Calendar,
  Flame,
  Globe,
  Instagram,
  ArrowRight,
  ExternalLink,
  Layers,
  Palette,
  Code,
  MessageSquare,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Lock,
  ArrowLeft,
  FileText,
  Bell,
  Plus,
  Trash2,
  X,
} from "lucide-react";

export const ClubDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [club, setClub] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "ABOUT" | "MEMBERS" | "DOMAINS" | "EVENTS" | "RECRUITMENT"
  >("ABOUT");

  // Following & Highlights
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [highlights, setHighlights] = useState<any[]>([]);

  // Add Highlight modal
  const [showAddHighlight, setShowAddHighlight] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newCategory, setNewCategory] = useState<"PAST_EVENT" | "ACHIEVEMENT" | "WORKSHOP" | "MEDIA">("PAST_EVENT");
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newExternalUrl, setNewExternalUrl] = useState("");
  const [savingHighlight, setSavingHighlight] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api(`/clubs/${slug}`)
      .then((data: any) => {
        setClub(data);
        setIsFollowing(data.isFollowing || false);
        setFollowersCount(data.followersCount || 0);
        setHighlights(data.highlights || []);
      })
      .catch((err) => {
        alert(err?.message || "Club not found");
        navigate("/clubs");
      })
      .finally(() => setLoading(false));
  }, [slug]);

  const handleToggleFollow = async () => {
    if (!club) return;
    try {
      const res = await api<any>(`/clubs/${club.slug}/follow`, { method: "POST" });
      setIsFollowing(res.following);
      setFollowersCount((prev) => (res.following ? prev + 1 : Math.max(0, prev - 1)));
    } catch (err: any) {
      alert(err?.message || "Failed to update follow status");
    }
  };

  const handleCreateHighlight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!club || !newTitle.trim() || !newDescription.trim()) return;
    setSavingHighlight(true);
    try {
      const created = await api<any>(`/clubs/${club.slug}/highlights`, {
        method: "POST",
        body: JSON.stringify({
          title: newTitle.trim(),
          description: newDescription.trim(),
          category: newCategory,
          mediaUrl: newMediaUrl.trim() || null,
          externalUrl: newExternalUrl.trim() || null,
        }),
      });
      setHighlights([created, ...highlights]);
      setShowAddHighlight(false);
      setNewTitle("");
      setNewDescription("");
      setNewMediaUrl("");
      setNewExternalUrl("");
    } catch (err: any) {
      alert(err?.message || "Failed to add highlight");
    } finally {
      setSavingHighlight(false);
    }
  };

  const handleDeleteHighlight = async (id: string) => {
    if (!club) return;
    if (!confirm("Are you sure you want to delete this highlight?")) return;
    try {
      await api(`/clubs/${club.slug}/highlights/${id}`, { method: "DELETE" });
      setHighlights(highlights.filter((h) => h.id !== id));
    } catch (err: any) {
      alert(err?.message || "Failed to delete highlight");
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading club details...</div>;
  }

  if (!club) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700">Club not found</p>
        <Link to="/clubs" className="inline-block px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
          Back to Clubs Directory
        </Link>
      </div>
    );
  }

  // Filter members by role groups
  const leadership = club.members.filter((m: any) =>
    ["PRESIDENT", "VICE_PRESIDENT", "SECRETARY"].includes(m.role)
  );
  const domainHeads = club.members.filter((m: any) => m.role === "DOMAIN_HEAD");
  const coreMembers = club.members.filter((m: any) => m.role === "CORE");
  const generalMembers = club.members.filter((m: any) => m.role === "MEMBER");

  const activeDrive = club.drives?.find((d: any) => d.status === "OPEN");

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/clubs")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Clubs Directory
        </button>

        {club.isManager && activeDrive && (
          <Link
            to={`/clubs/${club.slug}/recruitment/${activeDrive.id}/review`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Review Drive Applications
          </Link>
        )}
      </div>

      {/* Club Banner Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Cover */}
        <div
          className="h-44 w-full relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${club.accentColor || "#6366f1"} 0%, #0f172a 100%)`,
          }}
        >
          {club.coverUrl && (
            <img
              src={club.coverUrl}
              alt={club.name}
              className="w-full h-full object-cover opacity-30"
            />
          )}

          {club.recruiting && (
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-extrabold shadow-md">
                <Flame className="w-3.5 h-3.5 fill-current" />
                Recruiting Now
              </span>
            </div>
          )}

          <div className="absolute bottom-4 left-6 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
              {club.category}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-md text-white text-[10px] font-bold">
              {club.campus} Campus
            </span>
          </div>
        </div>

        {/* Header content */}
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{club.name}</h1>
                {club.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Club
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-600 font-medium max-w-2xl">{club.tagline}</p>
            </div>

            {/* Socials & Links */}
            <div className="flex flex-wrap items-center gap-2">
              {/* Follow Button */}
              <button
                onClick={handleToggleFollow}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  isFollowing
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                    : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                }`}
              >
                <Bell className={`w-3.5 h-3.5 ${isFollowing ? "fill-indigo-600 text-indigo-600" : ""}`} />
                <span>{isFollowing ? "Following" : "Follow"}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-extrabold ml-0.5">
                  {followersCount}
                </span>
              </button>

              {/* Schedule Event for club managers */}
              {club.isManager && (
                <Link
                  to={`/events/new?clubId=${club.id}&kind=OFFICIAL`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Schedule Event</span>
                </Link>
              )}

              {club.website && (
                <a
                  href={club.website}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-indigo-400 text-slate-700 transition-colors"
                  title="Website"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
              {club.instagram && (
                <a
                  href={club.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-pink-400 text-slate-700 transition-colors"
                  title="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {activeDrive && (
                <Link
                  to={`/recruitments/${activeDrive.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all"
                >
                  <Flame className="w-4 h-4" />
                  <span>Apply to Club</span>
                </Link>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 border-t border-slate-100 mt-6 pt-3 overflow-x-auto text-xs no-scrollbar">
            {[
              { key: "ABOUT", label: "About" },
              { key: "MEMBERS", label: `Members (${club.members.length})` },
              { key: "DOMAINS", label: `Domains & Work (${club.domains.length})` },
              { key: "EVENTS", label: `Events (${club.events.length})` },
              { key: "RECRUITMENT", label: `Recruitment ${club.recruiting ? "• Open" : ""}` },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key as any)}
                className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition-all ${
                  activeTab === t.key
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB 1: ABOUT */}
      {activeTab === "ABOUT" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                About the Society
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {club.description}
              </p>
            </div>

            {/* Promotional Material & Past Event Highlights */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    Past Events & Promotional Highlights
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Notable past achievements, flagship summits, and community initiatives.
                  </p>
                </div>
                {club.isManager && (
                  <button
                    onClick={() => setShowAddHighlight(true)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Highlight</span>
                  </button>
                )}
              </div>

              {highlights.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs text-slate-400">
                  No promotional highlights added yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {highlights.map((h: any) => (
                    <div
                      key={h.id}
                      className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50/50 hover:bg-white hover:shadow-sm transition-all flex flex-col justify-between"
                    >
                      {h.mediaUrl && (
                        <div className="h-32 w-full overflow-hidden relative">
                          <img
                            src={h.mediaUrl}
                            alt={h.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                            {h.category.replace("_", " ")}
                          </span>
                        </div>
                      )}
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          {!h.mediaUrl && (
                            <span className="inline-block mb-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {h.category.replace("_", " ")}
                            </span>
                          )}
                          <h3 className="text-xs font-extrabold text-slate-900 leading-snug">
                            {h.title}
                          </h3>
                          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed whitespace-pre-line">
                            {h.description}
                          </p>
                        </div>
                        {club.isManager && (
                          <div className="pt-2 border-t border-slate-200/60 flex justify-end">
                            <button
                              onClick={() => handleDeleteHighlight(h.id)}
                              className="text-[10px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Domains preview */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Operating Domains
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {club.domains.map((d: any) => (
                  <div key={d.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                    <div className="font-extrabold text-xs text-slate-900">{d.name}</div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{d.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Leadership box */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Leadership Team
              </h3>
              <div className="space-y-3">
                {leadership.map((l: any) => (
                  <Link
                    key={l.userId}
                    to={`/u/${l.userId}`}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-extrabold"
                      style={{ backgroundColor: l.user.avatarColor || "#6366f1" }}
                    >
                      {l.user.name[0]}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{l.user.name}</div>
                      <div className="text-[11px] text-indigo-600 font-semibold">{l.title || l.role}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Campus details box */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm text-xs space-y-2">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Club Information
              </h3>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Campus</span>
                <span className="font-bold text-slate-800">{club.campus} Campus</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Category</span>
                <span className="font-bold text-slate-800">{club.category}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Active Roster</span>
                <span className="font-bold text-slate-800">{club.members.length} verified members</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MEMBERS ROSTER GROUPED BY ROLE */}
      {activeTab === "MEMBERS" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-8">
          {/* 1. Leadership Row */}
          {leadership.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                Executive Leadership
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {leadership.map((m: any) => (
                  <Link
                    key={m.userId}
                    to={`/u/${m.userId}`}
                    className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/80 hover:shadow-sm transition-all flex items-center gap-3"
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-extrabold shadow-sm"
                      style={{ backgroundColor: m.user.avatarColor || "#6366f1" }}
                    >
                      {m.user.name[0]}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">{m.user.name}</div>
                      <div className="text-[11px] text-amber-700 font-bold">{m.title || m.role}</div>
                      <div className="text-[10px] text-slate-500">
                        {m.user.department} • Sem {m.user.semester}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 2. Domain Heads */}
          {domainHeads.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-500" />
                Domain Heads
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {domainHeads.map((m: any) => {
                  const domain = club.domains.find((d: any) => d.id === m.domainId);
                  return (
                    <Link
                      key={m.userId}
                      to={`/u/${m.userId}`}
                      className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 hover:shadow-sm transition-all flex items-center gap-3"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-extrabold shadow-sm"
                        style={{ backgroundColor: m.user.avatarColor || "#6366f1" }}
                      >
                        {m.user.name[0]}
                      </div>
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">{m.user.name}</div>
                        <div className="text-[11px] text-indigo-700 font-bold">
                          {m.title || `Head of ${domain?.name || "Domain"}`}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {m.user.department} • Sem {m.user.semester}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Core Team */}
          {coreMembers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Core Crew ({coreMembers.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {coreMembers.map((m: any) => (
                  <Link
                    key={m.userId}
                    to={`/u/${m.userId}`}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100 transition-colors flex items-center gap-2.5"
                  >
                    <div
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: m.user.avatarColor || "#6366f1" }}
                    >
                      {m.user.name[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{m.user.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{m.title || "Core Member"}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 4. General Members */}
          {generalMembers.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                Active Members ({generalMembers.length})
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                {generalMembers.map((m: any) => (
                  <Link
                    key={m.userId}
                    to={`/u/${m.userId}`}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 hover:bg-slate-100 transition-colors flex items-center gap-2"
                  >
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-[11px] font-bold"
                      style={{ backgroundColor: m.user.avatarColor || "#6366f1" }}
                    >
                      {m.user.name[0]}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-800 truncate">{m.user.name}</div>
                      <div className="text-[10px] text-slate-400">{m.user.department}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: DOMAINS & WORK SHOWCASE */}
      {activeTab === "DOMAINS" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-1">
              Domain Breakdown & Past Deliverables
            </h2>
            <p className="text-xs text-slate-500">
              Each domain handles specialized operations. Inspect past posters, code repositories, and event logistics reports.
            </p>
          </div>

          <div className="space-y-6">
            {club.domains.map((domain: any) => (
              <div
                key={domain.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-600" />
                      {domain.name} Domain
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{domain.description}</p>
                  </div>
                  {domain.head && (
                    <div className="text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                      Head: <span className="font-extrabold text-slate-900">{domain.head.name}</span>
                    </div>
                  )}
                </div>

                {/* Domain Work items */}
                {domain.works && domain.works.length > 0 ? (
                  <div>
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-3">
                      Showcase Work in {domain.name}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {domain.works.map((work: any) => (
                        <div
                          key={work.id}
                          className="rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50/50 flex flex-col justify-between"
                        >
                          {work.mediaUrl && (
                            <div className="h-32 w-full overflow-hidden bg-slate-900">
                              <img
                                src={work.mediaUrl}
                                alt={work.title}
                                className="w-full h-full object-cover hover:scale-105 transition-transform"
                              />
                            </div>
                          )}
                          <div className="p-3.5 space-y-1">
                            <h5 className="text-xs font-extrabold text-slate-900">{work.title}</h5>
                            <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                              {work.description}
                            </p>
                            {work.externalUrl && (
                              <a
                                href={work.externalUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 pt-1"
                              >
                                <span>Inspect link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-4 text-center text-xs text-slate-400">
                    No deliverables uploaded yet for this domain.
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: EVENTS */}
      {activeTab === "EVENTS" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
              Club Events & Workshops
            </h2>
            {club.isManager && (
              <Link
                to={`/events/new?clubId=${club.id}&kind=OFFICIAL`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Schedule Club Event</span>
              </Link>
            )}
          </div>

          {club.events && club.events.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {club.events.map((e: any) => (
                <Link
                  key={e.id}
                  to={`/events/${e.id}`}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-indigo-400 transition-all flex flex-col justify-between space-y-2"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {e.kind}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">{e.title}</h3>
                    <p className="text-xs text-slate-600 line-clamp-2">{e.description}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                    <span>{new Date(e.startsAt).toLocaleDateString()}</span>
                    <span className="text-indigo-600 font-bold">View details →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400">No events currently scheduled.</div>
          )}
        </div>
      )}

      {/* TAB 5: RECRUITMENT */}
      {activeTab === "RECRUITMENT" && (
        <div className="space-y-6">
          {activeDrive ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
              {club.isManager && (
                <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-extrabold text-indigo-900 block">Leadership & Review Portal</span>
                    <span className="text-indigo-700">Review candidate Google forms, inspect portfolios, shortlist, and dispatch interview meeting links with calendar invites.</span>
                  </div>
                  <Link
                    to={`/clubs/${club.slug}/recruitment/${activeDrive.id}/review`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex-shrink-0 transition-colors shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Open Review Desk</span>
                  </Link>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
                    <Flame className="w-3.5 h-3.5 fill-current text-amber-500" />
                    <span>Recruitment Drive Open</span>
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900">{activeDrive.title}</h2>
                  <p className="text-xs text-slate-600 max-w-2xl">{activeDrive.description}</p>
                </div>

                <Link
                  to={`/recruitments/${activeDrive.id}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all flex-shrink-0"
                >
                  <span>Open Application Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Eligibility & deadlines */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                <div>
                  <span className="font-extrabold text-slate-700 block">Eligibility:</span>
                  <span className="text-slate-600">{activeDrive.eligibility}</span>
                </div>
                <div>
                  <span className="font-extrabold text-slate-700 block">Closes on:</span>
                  <span className="text-slate-600">
                    {new Date(activeDrive.closesAt).toLocaleDateString()} at{" "}
                    {new Date(activeDrive.closesAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </div>

              {/* Domains hiring in this drive */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
                  Domains Hiring in this Drive ({activeDrive.domains.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeDrive.domains.map((dd: any) => (
                    <div key={dd.id} className="p-4 rounded-2xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-slate-900">{dd.domain.name}</span>
                        {dd.seats && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {dd.seats} seats
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{dd.requirements}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center shadow-sm">
              <Award className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h3 className="text-sm font-extrabold text-slate-700">No active recruitment drives open</h3>
              <p className="text-xs text-slate-500 mt-1">
                Recruitment drives will appear here and on the Upcoming Events dashboard when announced.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Modal: Add Highlight */}
      {showAddHighlight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Add Club Highlight & Promotional Post
              </h3>
              <button
                onClick={() => setShowAddHighlight(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateHighlight} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Highlight Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Winner at National Web3 Summit 2025"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                >
                  <option value="PAST_EVENT">Past Event</option>
                  <option value="ACHIEVEMENT">Achievement & Awards</option>
                  <option value="WORKSHOP">Workshop / Bootcamp</option>
                  <option value="MEDIA">Promotional Media</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Highlight key achievements, participation metrics, and leadership takeaways..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Image / Poster URL (Optional)</label>
                <input
                  type="url"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">External Link (Optional)</label>
                <input
                  type="url"
                  value={newExternalUrl}
                  onChange={(e) => setNewExternalUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddHighlight(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingHighlight}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 disabled:opacity-50"
                >
                  {savingHighlight ? "Saving..." : "Save Highlight"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
