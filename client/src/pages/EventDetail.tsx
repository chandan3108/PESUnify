import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Calendar,
  MapPin,
  Users,
  Check,
  MessageSquare,
  Plus,
  Flame,
} from "lucide-react";

export const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const [event, setEvent] = useState<any | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");

  const loadData = () => {
    if (!id) return;
    setLoading(true);
    api(`/events/${id}`)
      .then((ev) => {
        setEvent(ev);
        return api(`/posts?eventId=${ev.id}`);
      })
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleRsvp = async (status: "GOING" | "INTERESTED") => {
    const nextStatus = event.myStatus === status ? null : status;
    try {
      await api(`/events/${id}/rsvp`, {
        method: "POST",
        body: JSON.stringify({ status: nextStatus }),
      });
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to update RSVP");
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/posts", {
        method: "POST",
        body: JSON.stringify({
          eventId: id,
          title: postTitle,
          body: postBody,
          type: "DISCUSSION",
        }),
      });
      setShowPostModal(false);
      setPostTitle("");
      setPostBody("");
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to post");
    }
  };

  if (loading || !event) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading event...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Event Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {event.isHackathon ? "🔥 Hackathon" : "Campus Event"}
              </span>
              {event.hostCommunity && (
                <span className="text-xs text-slate-500 font-semibold">
                  Hosted by {event.hostCommunity.name}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{event.title}</h1>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => handleRsvp("GOING")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                event.myStatus === "GOING"
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700"
              }`}
            >
              {event.myStatus === "GOING" ? "Going ✓" : "Going"}
            </button>
            <button
              onClick={() => handleRsvp("INTERESTED")}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                event.myStatus === "INTERESTED"
                  ? "bg-amber-100 text-amber-900 font-bold"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              Interested
            </button>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4">
          {event.description}
        </p>

        {/* Schedule & Venue */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-indigo-600" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Date & Time</div>
              <div className="font-semibold text-slate-800">
                {new Date(event.startsAt).toLocaleString([], {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-rose-600" />
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Venue / Campus</div>
              <div className="font-semibold text-slate-800">{event.location}</div>
            </div>
          </div>
        </div>

        {/* Attendees row */}
        {event.attendees && event.attendees.length > 0 && (
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Attending Students ({event.going} confirmed)
            </div>
            <div className="flex flex-wrap gap-2">
              {event.attendees.map((att: any) => (
                <Link
                  key={att.id}
                  to={`/u/${att.id}`}
                  className="flex items-center gap-1.5 p-1.5 pr-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white text-[10px] font-bold"
                    style={{ backgroundColor: att.avatarColor || "#6366f1" }}
                  >
                    {att.name[0]}
                  </div>
                  <span>{att.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* EVENT DISCUSSION THREAD (Feature #10 - Centralized campus communication) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">
              Event Discussion Forum ({posts.length})
            </h2>
          </div>

          <button
            onClick={() => setShowPostModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Post Question or Note</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {posts.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              No questions or notes posted for this event yet. Ask about logistics, registration, or team formation!
            </p>
          ) : (
            posts.map((p) => (
              <div key={p.id} className="py-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{p.author?.name || "Student"}</span>
                    <span className="text-[10px] text-slate-400">
                      • {new Date(p.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="text-xs text-indigo-600 font-semibold">{p.comments} replies</span>
                </div>
                <h3 className="font-bold text-xs text-slate-800">{p.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">{p.body}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CREATE POST MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Ask or Discuss regarding {event.title}</h3>
            <form onSubmit={handleCreatePost} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Topic</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Is lunch provided? / Looking for 1 ML person"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Details</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Add details..."
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl"
                >
                  Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
