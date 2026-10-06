import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.js";
import {
  ChevronUp,
  ChevronDown,
  MessageSquare,
  Pin,
  Lock,
  Paperclip,
  Image as ImageIcon,
  FileText,
  Upload,
  Send,
  CornerDownRight,
  Sparkles,
  ExternalLink,
  Flame,
  Clock,
  TrendingUp,
  X,
  AlertCircle,
} from "lucide-react";

interface ForumProps {
  communityId?: string;
  eventId?: string;
  flairs?: string[];
}

export const Forum: React.FC<ForumProps> = ({ communityId, eventId, flairs = [] }) => {
  const { user } = useAuth();

  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<"hot" | "new" | "top">("hot");
  const [selectedFlair, setSelectedFlair] = useState<string>("ALL");

  // Post composer state
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [postType, setPostType] = useState<"DISCUSSION" | "LOOKING_FOR" | "QUESTION">("DISCUSSION");
  const [flair, setFlair] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Expanded post for threaded comments
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [expandedPost, setExpandedPost] = useState<any | null>(null);
  const [loadingExpanded, setLoadingExpanded] = useState(false);

  // New comment state
  const [commentBody, setCommentBody] = useState("");
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);

  const loadPosts = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (communityId) params.set("communityId", communityId);
    if (eventId) params.set("eventId", eventId);
    params.set("sort", sort);
    if (selectedFlair !== "ALL") params.set("flair", selectedFlair);

    api<any[]>(`/posts?${params.toString()}`)
      .then((data) => setPosts(data || []))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, [communityId, eventId, sort, selectedFlair]);

  const loadExpandedPost = (postId: string) => {
    setLoadingExpanded(true);
    api(`/posts/${postId}`)
      .then((data) => setExpandedPost(data))
      .catch((err) => console.error(err))
      .finally(() => setLoadingExpanded(false));
  };

  const handleVote = async (targetType: "POST" | "COMMENT", targetId: string, value: number) => {
    try {
      const res = await api<any>("/votes", {
        method: "POST",
        body: JSON.stringify({ targetType, targetId, value }),
      });

      if (targetType === "POST") {
        setPosts(
          posts.map((p) =>
            p.id === targetId ? { ...p, score: res.score, myVote: res.userVote } : p
          )
        );
        if (expandedPost && expandedPost.id === targetId) {
          setExpandedPost({ ...expandedPost, score: res.score, myVote: res.userVote });
        }
      } else {
        // Refresh expanded post comments
        if (expandedPostId) loadExpandedPost(expandedPostId);
      }
    } catch (err: any) {
      alert(err?.message || "Failed to vote");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploadingFile(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("files", files[i]);
      }
      const res = await fetch("/api/uploads", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (data.files) {
        setAttachments([...attachments, ...data.files]);
      }
    } catch (err: any) {
      alert(err?.message || "Upload failed");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api("/posts", {
        method: "POST",
        body: JSON.stringify({
          communityId: communityId || null,
          eventId: eventId || null,
          type: postType,
          title,
          body,
          flair: flair || null,
          anonymous,
          attachments,
        }),
      });
      setShowComposer(false);
      setTitle("");
      setBody("");
      setFlair("");
      setAttachments([]);
      setAnonymous(false);
      loadPosts();
    } catch (err: any) {
      alert(err?.message || "Failed to create post");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent, parentId: string | null = null) => {
    e.preventDefault();
    if (!commentBody.trim() || !expandedPostId) return;
    setSubmittingComment(true);
    try {
      await api(`/posts/${expandedPostId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          body: commentBody,
          parentId,
        }),
      });
      setCommentBody("");
      setReplyingToId(null);
      loadExpandedPost(expandedPostId);
      // Increment count on list
      setPosts(
        posts.map((p) =>
          p.id === expandedPostId ? { ...p, comments: (p.comments || 0) + 1 } : p
        )
      );
    } catch (err: any) {
      alert(err?.message || "Failed to post comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  // Recursive Threaded Comment Component
  const CommentNode: React.FC<{ comment: any; depth?: number }> = ({ comment, depth = 0 }) => {
    const isReplying = replyingToId === comment.id;

    return (
      <div
        className={`text-xs space-y-2.5 ${
          depth > 0 ? "ml-4 sm:ml-6 pl-3 border-l-2 border-slate-200" : ""
        }`}
      >
        <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
          {/* Comment header */}
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <div
                className="w-5 h-5 rounded-md flex items-center justify-center text-white font-extrabold text-[10px]"
                style={{ backgroundColor: comment.author?.avatarColor || "#6366f1" }}
              >
                {comment.author?.name ? comment.author.name[0] : "A"}
              </div>
              <span className="font-extrabold text-slate-800">
                {comment.author?.name || "Anonymous Student"}
              </span>
            </div>
            <span className="text-slate-400">
              {new Date(comment.createdAt).toLocaleDateString()}
            </span>
          </div>

          {/* Comment body */}
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{comment.body}</p>

          {/* Comment attachments */}
          {comment.attachments && comment.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {comment.attachments.map((att: any) => (
                <a
                  key={att.id}
                  href={att.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-indigo-600"
                >
                  <Paperclip className="w-3 h-3" />
                  <span className="truncate max-w-[140px]">{att.name}</span>
                </a>
              ))}
            </div>
          )}

          {/* Comment action toolbar */}
          <div className="flex items-center gap-3 pt-1 text-[11px] font-bold text-slate-500">
            {/* Upvote / Downvote */}
            <div className="flex items-center gap-1 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => handleVote("COMMENT", comment.id, 1)}
                className={`p-0.5 hover:text-indigo-600 ${
                  comment.myVote === 1 ? "text-indigo-600 font-extrabold" : ""
                }`}
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[12px] text-center">{comment.score}</span>
              <button
                onClick={() => handleVote("COMMENT", comment.id, -1)}
                className={`p-0.5 hover:text-rose-600 ${
                  comment.myVote === -1 ? "text-rose-600 font-extrabold" : ""
                }`}
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setReplyingToId(isReplying ? null : comment.id)}
              className="inline-flex items-center gap-1 hover:text-indigo-600"
            >
              <CornerDownRight className="w-3 h-3" />
              <span>Reply</span>
            </button>
          </div>
        </div>

        {/* Inline reply composer */}
        {isReplying && (
          <form
            onSubmit={(e) => handleAddComment(e, comment.id)}
            className="flex items-center gap-2 pt-1 pl-2"
          >
            <input
              type="text"
              autoFocus
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={`Replying to ${comment.author?.name || "student"}...`}
              className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 text-xs"
            />
            <button
              type="submit"
              disabled={submittingComment}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs"
            >
              Send
            </button>
          </form>
        )}

        {/* Nested replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {comment.replies.map((reply: any) => (
              <CommentNode key={reply.id} comment={reply} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Forum Toolbar: Sort + Flair filter + Create Post button */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Sort Controls */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold text-slate-600">
          <button
            onClick={() => setSort("hot")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              sort === "hot" ? "bg-white text-slate-900 shadow-sm" : "hover:text-slate-900"
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Hot</span>
          </button>
          <button
            onClick={() => setSort("new")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              sort === "new" ? "bg-white text-slate-900 shadow-sm" : "hover:text-slate-900"
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-indigo-500" />
            <span>New</span>
          </button>
          <button
            onClick={() => setSort("top")}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              sort === "top" ? "bg-white text-slate-900 shadow-sm" : "hover:text-slate-900"
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span>Top</span>
          </button>
        </div>

        {/* Action button */}
        <button
          onClick={() => setShowComposer(!showComposer)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Create Post</span>
        </button>
      </div>

      {/* Post Composer Drawer */}
      {showComposer && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white rounded-3xl border border-indigo-200 p-6 shadow-md space-y-4 text-xs animate-in slide-in-from-top-2"
        >
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-900">Create Community Post</h3>
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Post Type</label>
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
              >
                <option value="DISCUSSION">Discussion</option>
                <option value="QUESTION">Question</option>
                <option value="LOOKING_FOR">Looking for Teammate</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Flair</label>
              <input
                type="text"
                placeholder="e.g. Tech Deepdive, Question, Resource"
                value={flair}
                onChange={(e) => setFlair(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Title</label>
            <input
              type="text"
              required
              placeholder="Descriptive title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold text-slate-900"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Body Text</label>
            <textarea
              required
              rows={4}
              placeholder="Share context, code snippets, or discussion points..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
            />
          </div>

          {/* Attachments Dropzone */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-700">Attach Media or Documents</label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Files</span>
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              {uploadingFile && <span className="text-slate-400">Uploading files...</span>}
            </div>

            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {attachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-semibold"
                  >
                    <Paperclip className="w-3 h-3 text-slate-400" />
                    <span className="truncate max-w-[150px]">{att.name}</span>
                    <button
                      type="button"
                      onClick={() => setAttachments(attachments.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {postType === "QUESTION" && (
            <label className="flex items-center gap-2 pt-1 font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600"
              />
              <span>Post anonymously (name hidden publicly, visible to moderators)</span>
            </label>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold shadow-md shadow-indigo-200 disabled:opacity-50"
            >
              {submitting ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      )}

      {/* Posts List */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading discussions...</div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center text-xs text-slate-500 font-medium">
          No posts in this discussion feed yet. Be the first to start a conversation!
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const isExpanded = expandedPostId === post.id;
            return (
              <div
                key={post.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm space-y-3 transition-all"
              >
                {/* Voting column + Post Header */}
                <div className="flex items-start gap-3.5">
                  {/* Upvote / Score / Downvote */}
                  <div className="flex flex-col items-center bg-slate-50 border border-slate-200/80 rounded-2xl p-1 text-xs font-extrabold flex-shrink-0">
                    <button
                      onClick={() => handleVote("POST", post.id, 1)}
                      className={`p-1 hover:text-indigo-600 transition-colors ${
                        post.myVote === 1 ? "text-indigo-600 font-black" : "text-slate-400"
                      }`}
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <span className="min-w-[20px] text-center text-slate-800">{post.score}</span>
                    <button
                      onClick={() => handleVote("POST", post.id, -1)}
                      className={`p-1 hover:text-rose-600 transition-colors ${
                        post.myVote === -1 ? "text-rose-600 font-black" : "text-slate-400"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Main Content */}
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      {post.pinned && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <Pin className="w-2.5 h-2.5" /> Pinned
                        </span>
                      )}
                      {post.flair && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {post.flair}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        Posted by{" "}
                        <span className="font-bold text-slate-700">
                          {post.author ? post.author.name : "Anonymous"}
                        </span>
                        {" • "}
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {post.body}
                    </p>

                    {/* Inline Attachments previews */}
                    {post.attachments && post.attachments.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {post.attachments.map((att: any) => (
                          <div
                            key={att.id}
                            className="rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-50 flex flex-col"
                          >
                            {att.kind === "image" ? (
                              <img src={att.url} alt={att.name} className="max-h-48 w-full object-cover" />
                            ) : (
                              <div className="p-3 flex items-center gap-2 text-xs">
                                <FileText className="w-4 h-4 text-indigo-600" />
                                <span className="font-bold text-slate-800 truncate">{att.name}</span>
                              </div>
                            )}
                            <div className="p-2 bg-white flex items-center justify-between text-[11px]">
                              <span className="text-slate-400 truncate max-w-[150px]">{att.name}</span>
                              <a
                                href={att.url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                              >
                                <span>Download</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="pt-2 flex items-center gap-4 text-xs font-bold text-slate-500">
                      <button
                        onClick={() => {
                          if (isExpanded) {
                            setExpandedPostId(null);
                          } else {
                            setExpandedPostId(post.id);
                            loadExpandedPost(post.id);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
                      >
                        <MessageSquare className="w-4 h-4 text-slate-400" />
                        <span>{post.comments || 0} Comments</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Threaded Comments Section */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                    {/* Top-level comment composer */}
                    <form
                      onSubmit={(e) => handleAddComment(e, null)}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={commentBody}
                        onChange={(e) => setCommentBody(e.target.value)}
                        placeholder="Add your comment to this discussion..."
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 text-xs font-medium"
                      />
                      <button
                        type="submit"
                        disabled={submittingComment}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm disabled:opacity-50"
                      >
                        Comment
                      </button>
                    </form>

                    {/* Comment Tree */}
                    {loadingExpanded ? (
                      <div className="py-4 text-center text-xs text-slate-400">Loading replies...</div>
                    ) : expandedPost?.comments && expandedPost.comments.length > 0 ? (
                      <div className="space-y-3 pt-2">
                        {expandedPost.comments.map((rootComment: any) => (
                          <CommentNode key={rootComment.id} comment={rootComment} />
                        ))}
                      </div>
                    ) : (
                      <div className="py-4 text-center text-xs text-slate-400">
                        No comments yet. Start the thread!
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
