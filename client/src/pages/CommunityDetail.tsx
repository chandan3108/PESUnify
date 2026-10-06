import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.js";
import { Forum } from "../components/Forum.js";
import {
  Users,
  MessageSquare,
  Plus,
  Shield,
  Calendar,
  Layers,
  Sparkles,
  Lock,
  Clock,
  CheckCircle2,
  XCircle,
  Sprout,
  Flame,
  Star,
  X,
  MapPin,
  Check,
} from "lucide-react";

export const CommunityDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  const [community, setCommunity] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "DISCUSSIONS" | "MEETUPS" | "MEMBERS" | "ABOUT" | "REQUESTS"
  >("DISCUSSIONS");

  // Join request state
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinAnswer, setJoinAnswer] = useState("");
  const [joinLevel, setJoinLevel] = useState(1);
  const [submittingJoin, setSubmittingJoin] = useState(false);

  // Mod join requests
  const [joinRequests, setJoinRequests] = useState<any[]>([]);

  // Schedule meetup modal state
  const [showMeetupModal, setShowMeetupModal] = useState(false);
  const [meetupTitle, setMeetupTitle] = useState("");
  const [meetupDescription, setMeetupDescription] = useState("");
  const [meetupStartsAt, setMeetupStartsAt] = useState("");
  const [meetupLocation, setMeetupLocation] = useState("");
  const [submittingMeetup, setSubmittingMeetup] = useState(false);

  const loadData = () => {
    if (!slug) return;
    setLoading(true);
    api<any>(`/communities/${slug}`)
      .then((c) => {
        setCommunity(c);
        if (c.isMod) {
          api<any[]>(`/communities/${c.id}/join-requests`)
            .then(setJoinRequests)
            .catch(() => {});
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [slug]);

  const handleSendJoinRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!community) return;
    setSubmittingJoin(true);
    try {
      await api(`/communities/${community.id}/join-requests`, {
        method: "POST",
        body: JSON.stringify({ answer: joinAnswer, level: joinLevel }),
      });
      alert("Join request submitted!");
      setShowJoinModal(false);
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to submit request");
    } finally {
      setSubmittingJoin(false);
    }
  };

  const handleReviewRequest = async (requestId: string, approve: boolean) => {
    try {
      await api(`/join-requests/${requestId}/${approve ? "approve" : "reject"}`, {
        method: "POST",
      });
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to process request");
    }
  };

  const handleScheduleMeetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!community) return;
    setSubmittingMeetup(true);
    try {
      await api(`/communities/${community.id}/meetups`, {
        method: "POST",
        body: JSON.stringify({
          title: meetupTitle,
          description: meetupDescription,
          startsAt: meetupStartsAt,
          location: meetupLocation,
        }),
      });
      alert("Community meetup scheduled!");
      setShowMeetupModal(false);
      setMeetupTitle("");
      setMeetupDescription("");
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to schedule meetup");
    } finally {
      setSubmittingMeetup(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading community...</div>;
  }

  if (!community) {
    return (
      <div className="py-20 text-center space-y-3">
        <p className="text-sm font-bold text-slate-700">Community not found</p>
        <Link to="/communities" className="inline-block px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
          Back to Communities
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Community Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {/* Cover */}
        <div
          className="h-36 w-full relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${community.accentColor || "#6366f1"} 0%, #0f172a 100%)`,
          }}
        >
          {community.coverUrl && (
            <img
              src={community.coverUrl}
              alt={community.name}
              className="w-full h-full object-cover opacity-40"
            />
          )}

          <div className="absolute top-4 right-4 flex items-center gap-2">
            {community.visibility !== "PUBLIC" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                <Lock className="w-3 h-3" />
                {community.visibility}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  {community.name}
                </h1>
                {community.joined && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                    <Check className="w-3 h-3 text-emerald-600" />
                    Joined ({community.myRole})
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 font-medium max-w-2xl">{community.description}</p>
            </div>

            {/* Join status button */}
            {!community.joined && (
              <div>
                {community.joinRequestStatus === "PENDING" ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                    <Clock className="w-4 h-4 text-amber-600" />
                    Request Pending Approval
                  </span>
                ) : (
                  <button
                    onClick={() => setShowJoinModal(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all"
                  >
                    <span>Request to Join</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 border-t border-slate-100 mt-6 pt-3 overflow-x-auto text-xs no-scrollbar">
            {[
              { key: "DISCUSSIONS", label: `Discussions (${community._count?.posts || 0})` },
              { key: "MEETUPS", label: `Meetups (${community.meetups?.length || 0})` },
              { key: "MEMBERS", label: `Members (${community.members?.length || 0})` },
              { key: "ABOUT", label: "About & Rules" },
              ...(community.isMod
                ? [{ key: "REQUESTS", label: `Requests (${joinRequests.length})` }]
                : []),
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key as any)}
                className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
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

      {/* Non-member banner */}
      {!community.joined && (
        <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs text-indigo-900 flex items-center justify-between gap-3">
          <p className="font-semibold">
            You are browsing as a guest. Request to join this squad to post discussions, share attachments, and attend unofficial meetups.
          </p>
          <button
            onClick={() => setShowJoinModal(true)}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm flex-shrink-0"
          >
            Request Join
          </button>
        </div>
      )}

      {/* TAB 1: REDDIT-STYLE FORUM */}
      {activeTab === "DISCUSSIONS" && (
        <Forum communityId={community.id} flairs={["General", "Showcase", "Resource", "Question"]} />
      )}

      {/* TAB 2: UNOFFICIAL MEETUPS */}
      {activeTab === "MEETUPS" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Community Meetups & Hangouts
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Unofficial casual meetups organized inside this squad. Visible to members only.
              </p>
            </div>

            {community.joined && (
              <button
                onClick={() => setShowMeetupModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Meetup</span>
              </button>
            )}
          </div>

          {community.meetups && community.meetups.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {community.meetups.map((m: any) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3"
                >
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Unofficial Meetup
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">{m.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{m.description}</p>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600 font-medium pt-2 border-t border-slate-200/60">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{new Date(m.startsAt).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{m.location}</span>
                    </div>
                  </div>

                  <Link
                    to={`/events/${m.id}`}
                    className="block text-center py-2 rounded-xl bg-white border border-slate-200 hover:border-indigo-400 font-bold text-xs text-indigo-600 transition-colors"
                  >
                    View RSVP & Meetup Details
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              No unofficial meetups currently scheduled. Members can plan one anytime!
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MEMBERS */}
      {activeTab === "MEMBERS" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
            Community Squad Members
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {community.members?.map((m: any) => {
              const lvl = m.level || 1;
              return (
                <Link
                  key={m.id}
                  to={`/u/${m.id}`}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100 transition-all flex items-center gap-3 text-xs"
                >
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-extrabold shadow-sm flex-shrink-0"
                    style={{ backgroundColor: m.avatarColor || "#6366f1" }}
                  >
                    {m.name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-slate-900 truncate">{m.name}</div>
                    <div className="text-[10px] text-slate-500">{m.department} • Sem {m.semester}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {m.role !== "MEMBER" && (
                        <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800">
                          {m.role}
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-slate-400">
                        {lvl === 3 ? "Devoted" : lvl === 2 ? "Active" : "Curious"}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: ABOUT & RULES */}
      {activeTab === "ABOUT" && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6 text-xs">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm mb-2">Description</h3>
            <p className="text-slate-700 leading-relaxed">{community.description}</p>
          </div>

          {community.rules && community.rules.length > 0 && (
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-sm">Community Guidelines</h3>
              <ol className="list-decimal pl-4 space-y-1 text-slate-600 leading-relaxed">
                {community.rules.map((r: string, idx: number) => (
                  <li key={idx}>{r}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: MODERATOR JOIN REQUESTS QUEUE */}
      {activeTab === "REQUESTS" && community.isMod && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
            Pending Membership Requests ({joinRequests.length})
          </h2>

          {joinRequests.length === 0 ? (
            <div className="py-12 text-center text-slate-400">No pending join requests.</div>
          ) : (
            <div className="space-y-3">
              {joinRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="font-extrabold text-sm text-slate-900">{req.user?.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {req.user?.department} • Semester {req.user?.semester}
                    </div>
                    {req.answer && (
                      <p className="text-slate-700 bg-white p-2 rounded-xl border border-slate-200/60 mt-1">
                        "{req.answer}"
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleReviewRequest(req.id, true)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleReviewRequest(req.id, false)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Join Request Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900">
                Request to Join {community.name}
              </h3>
              <button onClick={() => setShowJoinModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendJoinRequest} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {community.joinQuestion || "Why do you want to join this group?"}
                </label>
                <textarea
                  required
                  rows={3}
                  value={joinAnswer}
                  onChange={(e) => setJoinAnswer(e.target.value)}
                  placeholder="Tell the moderators about your interests..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingJoin}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-extrabold shadow-sm disabled:opacity-50"
                >
                  {submittingJoin ? "Submitting..." : "Submit Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Schedule Meetup Modal */}
      {showMeetupModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Schedule Unofficial Meetup
              </h3>
              <button onClick={() => setShowMeetupModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleScheduleMeetup} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Meetup Title</label>
                <input
                  type="text"
                  required
                  value={meetupTitle}
                  onChange={(e) => setMeetupTitle(e.target.value)}
                  placeholder="e.g. Game Jam Show & Tell / Weekend Kanji Study"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={meetupStartsAt}
                  onChange={(e) => setMeetupStartsAt(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">On-Campus Location</label>
                <input
                  type="text"
                  required
                  value={meetupLocation}
                  onChange={(e) => setMeetupLocation(e.target.value)}
                  placeholder="e.g. RR Food Court, 2nd Floor / Central Library steps"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={meetupDescription}
                  onChange={(e) => setMeetupDescription(e.target.value)}
                  placeholder="What will members do at this meetup?"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMeetupModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingMeetup}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white font-extrabold shadow-sm disabled:opacity-50"
                >
                  {submittingMeetup ? "Publishing..." : "Schedule Meetup"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
