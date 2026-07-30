"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Pause, Play } from "lucide-react";
import type { VideoCardData } from "@/types";
import { formatCompactNumber } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";

export function ShortsFeed({ initialShorts, startId }: { initialShorts: VideoCardData[]; startId?: string }) {
  const [shorts, setShorts] = useState(initialShorts);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (startId && containerRef.current) {
      const idx = shorts.findIndex((s) => s.id === startId);
      if (idx > 0) {
        containerRef.current.scrollTo({ top: idx * containerRef.current.clientHeight });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadMore() {
    const res = await fetch("/api/videos?shorts=true&limit=10");
    const data = await res.json();
    if (data.videos?.length) {
      setShorts((prev) => [...prev, ...data.videos.filter((v: VideoCardData) => !prev.some((p) => p.id === v.id))]);
    }
  }

  return (
    <div
      ref={containerRef}
      onScroll={(e) => {
        const el = e.currentTarget;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 400) loadMore();
      }}
      className="no-scrollbar snap-y-mandatory h-[calc(100vh-4rem)] overflow-y-scroll md:h-screen"
    >
      {shorts.map((short) => (
        <ShortItem key={short.id} short={short} />
      ))}
    </div>
  );
}

function ShortItem({ short }: { short: VideoCardData }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(short.likes ?? 0);
  const { user } = useAuthStore();
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          video.play().then(() => setPlaying(true)).catch(() => {});
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.6 }
    );
    if (wrapperRef.current) observer.observe(wrapperRef.current);
    return () => observer.disconnect();
  }, []);

  function togglePlay() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  async function toggleLike() {
    if (!user) {
      pushToast("Sign in to like shorts", "error");
      return;
    }
    const res = await fetch(`/api/videos/${short.id}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "like" }),
    });
    if (res.ok) {
      const data = await res.json();
      setLikes(data.likes);
      setLiked(data.userState === "like");
    }
  }

  function share() {
    navigator.clipboard?.writeText(`${window.location.origin}/shorts/${short.id}`);
    pushToast("Link copied", "success");
  }

  return (
    <div ref={wrapperRef} className="snap-start flex h-[calc(100vh-4rem)] w-full items-center justify-center bg-black md:h-screen">
      <div className="relative h-full w-full max-w-[420px] overflow-hidden bg-neutral-950 md:rounded-2xl">
        <video
          ref={videoRef}
          src={short.videoUrl}
          loop
          muted={muted}
          playsInline
          onClick={togglePlay}
          className="h-full w-full object-cover"
        />

        {!playing && (
          <button onClick={togglePlay} className="absolute inset-0 flex items-center justify-center bg-black/20">
            <Play className="h-14 w-14 fill-white text-white" />
          </button>
        )}

        <button
          onClick={() => setMuted((m) => !m)}
          className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pb-6 text-white">
          <div className="flex items-center gap-2">
            <img src={short.channelAvatar || undefined} className="h-8 w-8 rounded-full" alt={short.channelName} />
            <p className="text-sm font-semibold">{short.channelName}</p>
          </div>
          <p className="mt-2 line-clamp-2 text-sm">{short.title}</p>
        </div>

        <div className="absolute bottom-24 right-3 flex flex-col items-center gap-5 text-white">
          <button onClick={toggleLike} className="flex flex-col items-center gap-1">
            <div className="rounded-full bg-black/40 p-2.5">
              <Heart className={liked ? "h-6 w-6 fill-red-500 text-red-500" : "h-6 w-6"} />
            </div>
            <span className="text-xs font-semibold">{formatCompactNumber(likes)}</span>
          </button>
          <button className="flex flex-col items-center gap-1">
            <div className="rounded-full bg-black/40 p-2.5">
              <MessageCircle className="h-6 w-6" />
            </div>
            <span className="text-xs font-semibold">Chat</span>
          </button>
          <button onClick={share} className="flex flex-col items-center gap-1">
            <div className="rounded-full bg-black/40 p-2.5">
              <Share2 className="h-6 w-6" />
            </div>
            <span className="text-xs font-semibold">Share</span>
          </button>
        </div>
      </div>
    </div>
  );
}
