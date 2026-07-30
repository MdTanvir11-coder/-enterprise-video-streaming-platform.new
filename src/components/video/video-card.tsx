"use client";

import Link from "next/link";
import { useState } from "react";
import { MoreVertical, Clock, ListPlus, Share2, Radio } from "lucide-react";
import type { VideoCardData } from "@/types";
import { formatCompactNumber, formatDuration, timeAgo } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";

export function VideoCard({ video, dense = false }: { video: VideoCardData; dense?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);
  const user = useAuthStore((s) => s.user);

  async function addToWatchLater(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    if (!user) {
      pushToast("Sign in to save videos", "error");
      return;
    }
    await fetch("/api/watch-later", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId: video.id }),
    });
    pushToast("Saved to Watch Later", "success");
  }

  function share(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    const url = `${window.location.origin}/watch/${video.id}`;
    navigator.clipboard?.writeText(url);
    pushToast("Link copied to clipboard", "success");
  }

  return (
    <Link href={`/watch/${video.id}`} className="group flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black/10 dark:bg-white/5">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs opacity-50">No thumbnail</div>
        )}
        {video.isLive ? (
          <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
            <Radio className="h-2.5 w-2.5" /> Live
          </span>
        ) : (
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white">
            {formatDuration(video.duration)}
          </span>
        )}
      </div>
      <div className="flex gap-2.5">
        {!dense && (
          <img
            src={video.channelAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=" + video.channelHandle}
            alt={video.channelName}
            className="mt-0.5 h-9 w-9 shrink-0 rounded-full object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{video.title}</h3>
          <p className="mt-1 line-clamp-1 text-xs opacity-60">{video.channelName}</p>
          <p className="line-clamp-1 text-xs opacity-60">
            {formatCompactNumber(video.views)} views • {timeAgo(video.createdAt)}
          </p>
        </div>
        <div className="relative shrink-0">
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            className="rounded-full p-1.5 opacity-0 transition hover:bg-black/10 group-hover:opacity-100 dark:hover:bg-white/10"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div
              className="glass absolute right-0 top-8 z-30 w-44 overflow-hidden rounded-xl py-1 shadow-xl"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                onClick={addToWatchLater}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-black/5 dark:hover:bg-white/10"
              >
                <Clock className="h-3.5 w-3.5" /> Watch later
              </button>
              <button
                onClick={share}
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs hover:bg-black/5 dark:hover:bg-white/10"
              >
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
