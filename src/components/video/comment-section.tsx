"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, Pin, Heart, MoreVertical, Trash2, Pencil } from "lucide-react";
import type { CommentData } from "@/types";
import { timeAgo, cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";

export function CommentSection({ videoId, isOwner }: { videoId: string; isOwner: boolean }) {
  const { user } = useAuthStore();
  const pushToast = useUiStore((s) => s.pushToast);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/videos/${videoId}/comments`);
    const data = await res.json();
    setComments(data.comments ?? []);
    setLoading(false);
  }

  async function postComment(text: string, parentId?: string) {
    if (!user) {
      pushToast("Sign in to comment", "error");
      return;
    }
    if (!text.trim()) return;
    const res = await fetch(`/api/videos/${videoId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: text, parentId }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => [data.comment, ...prev]);
      setContent("");
      setReplyContent("");
      setReplyTo(null);
    }
  }

  async function likeComment(id: string) {
    if (!user) {
      pushToast("Sign in to like comments", "error");
      return;
    }
    const res = await fetch(`/api/comments/${id}/like`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, likes: data.likes } : c)));
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (data.liked) next.add(id);
        else next.delete(id);
        return next;
      });
    }
  }

  async function pinComment(id: string) {
    const res = await fetch(`/api/comments/${id}/pin`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, pinned: data.pinned } : c)));
    }
  }

  async function heartComment(id: string) {
    const res = await fetch(`/api/comments/${id}/heart`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, hearted: data.hearted } : c)));
    }
  }

  async function deleteComment(id: string) {
    const res = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== id && c.parentId !== id));
      pushToast("Comment deleted", "success");
    }
  }

  async function saveEdit(id: string) {
    const res = await fetch(`/api/comments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: editContent }),
    });
    if (res.ok) {
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, content: editContent } : c)));
      setEditingId(null);
    }
  }

  const topLevel = comments.filter((c) => !c.parentId);
  const repliesOf = (id: string) => comments.filter((c) => c.parentId === id);

  return (
    <div className="mt-6">
      <h3 className="mb-4 text-base font-bold">{comments.length} Comments</h3>

      <div className="mb-6 flex gap-3">
        <img
          src={user?.avatarUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=guest"}
          className="h-9 w-9 rounded-full"
          alt="You"
        />
        <div className="flex-1">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && postComment(content)}
            placeholder="Add a comment..."
            className="w-full border-b border-[var(--sv-border)] bg-transparent pb-2 text-sm outline-none focus:border-violet-400"
          />
          {content && (
            <div className="mt-2 flex justify-end gap-2">
              <button onClick={() => setContent("")} className="rounded-full px-3 py-1.5 text-xs font-semibold">
                Cancel
              </button>
              <button
                onClick={() => postComment(content)}
                className="rounded-full bg-violet-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-violet-600"
              >
                Comment
              </button>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-1/3 rounded" />
                <div className="skeleton h-3 w-2/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {topLevel.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <img src={comment.userAvatar || undefined} className="h-9 w-9 rounded-full" alt={comment.userName} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {comment.pinned && (
                    <span className="flex items-center gap-1 text-xs font-semibold text-violet-500">
                      <Pin className="h-3 w-3" /> Pinned
                    </span>
                  )}
                  <p className="text-sm font-semibold">{comment.userName}</p>
                  <p className="text-xs opacity-50">{timeAgo(comment.createdAt)}</p>
                </div>

                {editingId === comment.id ? (
                  <div className="mt-1">
                    <input
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full border-b border-violet-400 bg-transparent pb-1 text-sm outline-none"
                    />
                    <div className="mt-1 flex gap-2">
                      <button onClick={() => saveEdit(comment.id)} className="text-xs font-semibold text-violet-500">
                        Save
                      </button>
                      <button onClick={() => setEditingId(null)} className="text-xs opacity-60">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-0.5 text-sm">{comment.content}</p>
                )}

                <div className="mt-1.5 flex items-center gap-3">
                  <button
                    onClick={() => likeComment(comment.id)}
                    className={cn(
                      "flex items-center gap-1 text-xs opacity-70 hover:opacity-100",
                      likedIds.has(comment.id) && "text-violet-500 opacity-100"
                    )}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" /> {comment.likes || ""}
                  </button>
                  <button
                    onClick={() => setReplyTo(replyTo === comment.id ? null : comment.id)}
                    className="text-xs font-semibold opacity-70 hover:opacity-100"
                  >
                    Reply
                  </button>
                  {isOwner && (
                    <>
                      <button
                        onClick={() => heartComment(comment.id)}
                        className={cn("opacity-70 hover:opacity-100", comment.hearted && "text-red-500 opacity-100")}
                        title="Heart"
                      >
                        <Heart className={cn("h-3.5 w-3.5", comment.hearted && "fill-red-500")} />
                      </button>
                      <button onClick={() => pinComment(comment.id)} className="opacity-70 hover:opacity-100" title="Pin">
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  {user?.id === comment.userId && (
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditContent(comment.content);
                        }}
                        className="opacity-60 hover:opacity-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => deleteComment(comment.id)} className="opacity-60 hover:text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {replyTo === comment.id && (
                  <div className="mt-2 flex gap-2">
                    <input
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && postComment(replyContent, comment.id)}
                      placeholder="Add a reply..."
                      className="flex-1 border-b border-[var(--sv-border)] bg-transparent pb-1 text-sm outline-none focus:border-violet-400"
                    />
                    <button
                      onClick={() => postComment(replyContent, comment.id)}
                      className="rounded-full bg-violet-500 px-3 py-1 text-xs font-semibold text-white"
                    >
                      Reply
                    </button>
                  </div>
                )}

                {repliesOf(comment.id).length > 0 && (
                  <div className="mt-3 space-y-3 border-l-2 border-[var(--sv-border)] pl-4">
                    {repliesOf(comment.id).map((reply) => (
                      <div key={reply.id} className="flex gap-2.5">
                        <img src={reply.userAvatar || undefined} className="h-7 w-7 rounded-full" alt={reply.userName} />
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-semibold">{reply.userName}</p>
                            <p className="text-[10px] opacity-50">{timeAgo(reply.createdAt)}</p>
                          </div>
                          <p className="text-xs">{reply.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
