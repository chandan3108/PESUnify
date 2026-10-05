import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.js";
import {
  Users,
  MessageSquare,
  Plus,
  ThumbsUp,
  Shield,
  HelpCircle,
  EyeOff,
  Flame,
} from "lucide-react";

export const CommunityDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  const [community, setCommunity] = useState<any | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);

  // Create post form state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"DISCUSSION" | "LOOKING_FOR" | "QUESTION">("DISCUSSION");
  const [anonymous, setAnonymous] = useState(false);

  // Active expanded comments
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [expandedPost, setExpandedPost] = useState<any | null>(null);
  const [commentText, setCommentText] = useState("");

  const loadData = () => {
    if (!slug) return;
    setLoading(true);
    api(`/communities/${slug}`)
      .then((c) => {
        setCommunity(c);
        return api(`/posts?communityId=${c.id}`);
      })
      .then(setPosts)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [slug]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/posts", {
        method: "POST",
        body: JSON.stringify({
          communityId: community.id,
          title,
          body,
          type,
          anonymous: type === "QUESTION" ? anonymous : false,
        }),
      });
      setShowCreatePost(false);
      setTitle("");
      setBody("");
      loadData();
    } catch (err: any) {
      alert(err?.message || "Failed to create post");
    }
  };

  const handleExpandPost = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      setExpandedPost(null);
      return;
    }
    setExpandedPostId(postId);
    const postDetails = await api(`/posts/${postId}`);
    setExpandedPost(postDetails);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !expandedPostId) return;
    try {
      await api(`/posts/${expandedPostId}/comments`, {
        method: "POST",
        body: JSON.stringify({ body: commentText.trim() }),
      });
      setCommentText("");
      const updated = await api(`/posts/${expandedPostId}`);
      setExpandedPost(updated);
    } catch (err: any) {
      alert(err?.message || "Failed to comment");
    }
  };

  const handleUpvote = async (commentId: string) => {
    try {
      await api(`/comments/${commentId}/upvote`, { method: "POST" });
      const updated = await api(`/posts/${expandedPostId}`);
      setExpandedPost(updated);
    } catch {
      // already upvoted
    }
  };

  if (loading || !community) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading community discussions...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-4xl p-3 rounded-2xl bg-slate-50 border border-slate-100">
              {community.emoji}
            </span>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{community.name}</h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {community._count.members} verified PESU members
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreatePost(true)}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-200 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Discussion / Ask Question</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
          {community.description}
        </p>
      </div>

      {/* POSTS LIST */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Discussions & Purpose-Driven Posts ({posts.length})
        </h2>

        {posts.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200">
            No posts here yet. Be the first to start a discussion!
          </div>
        ) : (
          posts.map((p) => {
            const isExpanded = expandedPostId === p.id;
            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {p.author ? (
                      <div className="flex items-center gap-2">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: p.author.avatarColor || "#6366f1" }}
                        >
                          {p.author.name[0]}
                        </div>
                        <span className="font-bold text-xs text-slate-800">{p.author.name}</span>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        <EyeOff className="w-3 h-3" /> Anonymous Student
                      </span>
                    )}

                    <span className="text-[10px] text-slate-400">
                      • {new Date(p.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      p.type === "QUESTION"
                        ? "bg-amber-100 text-amber-800"
                        : p.type === "LOOKING_FOR"
                        ? "bg-teal-100 text-teal-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {p.type.replace("_", " ")}
                  </span>
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">{p.title}</h3>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed whitespace-pre-line">
                    {p.body}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleExpandPost(p.id)}
                    className="font-bold text-indigo-600 hover:underline flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{p.comments} replies</span>
                  </button>
                </div>

                {/* Expanded replies thread */}
                {isExpanded && expandedPost && (
                  <div className="pt-3 border-t border-slate-100 space-y-3 bg-slate-50/50 p-3 rounded-xl mt-2 animate-in fade-in">
                    <div className="space-y-2">
                      {expandedPost.comments.length === 0 ? (
                        <p className="text-xs text-slate-400">No replies yet. Share your insight!</p>
                      ) : (
                        expandedPost.comments.map((cm: any) => (
                          <div key={cm.id} className="p-3 bg-white rounded-xl border border-slate-200/80 text-xs flex items-start justify-between gap-3">
                            <div>
                              <div className="font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                                <span>{cm.author.name}</span>
                                <span className="text-[10px] text-slate-400 font-normal">
                                  {new Date(cm.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </span>
                              </div>
                              <p className="text-slate-700 leading-relaxed">{cm.body}</p>
                            </div>

                            <button
                              onClick={() => handleUpvote(cm.id)}
                              className="px-2 py-1 rounded-lg bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200 text-[11px] font-bold flex items-center gap-1 flex-shrink-0"
                            >
                              <ThumbsUp className="w-3 h-3 text-indigo-500" />
                              <span>{cm.upvotes}</span>
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add reply input */}
                    <form onSubmit={handleAddComment} className="flex gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a helpful answer or response..."
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        disabled={!commentText.trim()}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold disabled:bg-slate-300"
                      >
                        Reply
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* CREATE POST MODAL */}
      {showCreatePost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base">Create Post in {community.name}</h3>
              <button onClick={() => setShowCreatePost(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreatePost} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Post Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["DISCUSSION", "LOOKING_FOR", "QUESTION"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`p-2 rounded-xl border text-xs font-bold ${
                        type === t ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      {t.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="What is your topic, question, or need?"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Details / Body
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide context, code, or details..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 outline-none focus:border-indigo-500"
                />
              </div>

              {/* Anonymous Question Option (Concept §23) */}
              {type === "QUESTION" && (
                <label className="flex items-start gap-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                    className="rounded text-indigo-600 mt-0.5"
                  />
                  <span>
                    <strong>Post anonymously.</strong> Your name will be hidden from peers so you can ask academic questions without hesitation. (Moderators can still identify accounts in case of guidelines abuse).
                  </span>
                </label>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreatePost(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md"
                >
                  Publish Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
