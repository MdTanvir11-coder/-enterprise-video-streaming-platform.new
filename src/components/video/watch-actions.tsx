"use client";

import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown, Share2, Clock, Flag, ListPlus, Bell } from "lucide-react";
import { formatCompactNumber, cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";

export function WatchActions({
  videoId,
  channelHandle,
  initialLikes,
  initialDislikes,
  isOwner,
}: {
  videoId: string;
  channelHandle: string;
  initialLikes: number;
  initialDislikes: number;
  isOwner: boolean;
}) {
  const { user } = useAuthStore();
  const pushToast = useUiStore((s) => s.pushToast);
  const [likes, setLikes] = useState(initialLikes);
  const [dislikes, setDislikes] = useState(initialDislikes);
  const [userState, setUserState] = useState<"like" | "dislike" | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/videos/${videoId}/like`)
      .then((r) => r.json())
      .then((d) => setUserState(d.userState));
    fetch(`/api/channels/${channelHandle}/subscribe`)
      .then((r) => r.json())
      .then((d) => setSubscribed(d.subscribed));
  }, [user, videoId, channelHandle]);

  async function react(type: "like" | "dislike") {
    if (!user) {
      pushToast("Sign in to react to videos", "error");
      return;
    }
    const res = await fetch(`/api/videos/${videoId}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    if (res.ok) {
      const data = await res.json();
      setLikes(data.likes);
      setDislikes(data.dislikes);
      setUserState(data.userState);
    }
  }

  async function toggleSubscribe() {
    if (!user) {
      pushToast("Sign in to subscribe", "error");
      return;
    }
    setSubLoading(true);
    try {
      const res = await fetch(`/api/channels/${channelHandle}/subscribe`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setSubscribed(data.subscribed);
        pushToast(data.subscribed ? "Subscribed!" : "Unsubscribed", "success");
      }
    } finally {
      setSubLoading(false);
    }
  }

  async function saveWatchLater() {
    if (!user) {
      pushToast("Sign in to save videos", "error");
      return;
    }
    await fetch("/api/watch-later", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId }),
    });
    pushToast("Saved to Watch Later", "success");
  }

  function share() {
    navigator.clipboard?.writeText(window.location.href);
    pushToast("Link copied to clipboard", "success");
  }

  async function report() {
    if (!user) {
      pushToast("Sign in to report", "error");
      return;
    }
    await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "video", targetId: videoId, reason: "Reported from watch page" }),
    });
    pushToast("Thanks — video reported for review", "success");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!isOwner && (
        <button
          onClick={toggleSubscribe}
          disabled={subLoading}
          className={cn(
            "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition",
            subscribed
              ? "bg-black/10 dark:bg-white/10"
              : "bg-[var(--sv-text)] text-[var(--sv-bg)] hover:opacity-90"
          )}
        >
          <Bell className="h-4 w-4" /> {subscribed ? "Subscribed" : "Subscribe"}
        </button>
      )}

      <div className="flex overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
        <button
          onClick={() => react("like")}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 text-sm font-semibold hover:bg-black/10 dark:hover:bg-white/10",
            userState === "like" && "text-violet-500"
          )}
        >
          <ThumbsUp className={cn("h-4 w-4", userState === "like" && "fill-violet-500")} /> {formatCompactNumber(likes)}
        </button>
        <div className="w-px bg-black/10 dark:bg-white/10" />
        <button
          onClick={() => react("dislike")}
          className={cn(
            "flex items-center gap-1.5 px-4 py-2 text-sm font-semibold hover:bg-black/10 dark:hover:bg-white/10",
            userState === "dislike" && "text-violet-500"
          )}
        >
          <ThumbsDown className={cn("h-4 w-4", userState === "dislike" && "fill-violet-500")} />
          {dislikes > 0 && formatCompactNumber(dislikes)}
        </button>
      </div>

      <button
        onClick={share}
        className="flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
      >
        <Share2 className="h-4 w-4" /> Share
      </button>

      <button
        onClick={saveWatchLater}
        className="flex items-center gap-1.5 rounded-full bg-black/5 px-4 py-2 text-sm font-semibold hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
      >
        <ListPlus className="h-4 w-4" /> Save
      </button>

      <button
        onClick={report}
        className="flex items-center gap-1.5 rounded-full bg-black/5 px-3 py-2 text-sm font-semibold hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
        title="Report"
      >
        <Flag className="h-4 w-4" />
      </button>
    </div>
  );
}
