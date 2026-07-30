"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { PlayCircle, Sparkles, TrendingUp } from "lucide-react";
import type { VideoCardData } from "@/types";
import { formatCompactNumber } from "@/lib/utils";

export function HeroBanner({ featured }: { featured: VideoCardData | null }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-anim",
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: "power3.out" }
      );
      gsap.to(".hero-orb-1", {
        x: 40,
        y: -20,
        duration: 6,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
      gsap.to(".hero-orb-2", {
        x: -30,
        y: 30,
        duration: 8,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative mx-4 mt-4 overflow-hidden rounded-3xl border border-[var(--sv-border)] bg-gradient-to-br from-violet-950 via-neutral-950 to-cyan-950 sm:mx-6"
    >
      <div className="hero-orb-1 absolute -left-20 -top-20 h-72 w-72 rounded-full bg-fuchsia-600/30 blur-[100px]" />
      <div className="hero-orb-2 absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-cyan-500/30 blur-[110px]" />

      <div className="relative grid gap-8 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-2 lg:items-center">
        <div className="text-white">
          <div className="hero-anim mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-violet-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> Premium Streaming Platform
          </div>
          <h1 className="hero-anim text-4xl font-black leading-[1.05] sm:text-5xl lg:text-6xl">
            Every story deserves a <span className="gradient-text">stage.</span>
          </h1>
          <p className="hero-anim mt-5 max-w-lg text-base text-white/70">
            Upload, stream, and connect with millions. StreamVerse brings cinematic quality video, live streaming, and
            creator tools into one beautifully crafted platform.
          </p>
          <div className="hero-anim mt-8 flex flex-wrap gap-3">
            <Link
              href={featured ? `/watch/${featured.id}` : "/explore"}
              className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition hover:scale-105"
            >
              <PlayCircle className="h-4.5 w-4.5" /> Start Watching
            </Link>
            <Link
              href="/explore?category=trending"
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
            >
              <TrendingUp className="h-4.5 w-4.5" /> Explore Trending
            </Link>
          </div>
        </div>

        {featured && (
          <Link
            href={`/watch/${featured.id}`}
            className="hero-anim group relative block overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
          >
            <div className="aspect-video w-full overflow-hidden bg-black">
              {featured.thumbnailUrl && (
                <img
                  src={featured.thumbnailUrl}
                  alt={featured.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                />
              )}
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-violet-300">Featured Today</p>
              <p className="mt-1 line-clamp-1 text-lg font-bold text-white">{featured.title}</p>
              <p className="text-sm text-white/60">
                {featured.channelName} • {formatCompactNumber(featured.views)} views
              </p>
            </div>
            <div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
              <div className="rounded-full bg-white/20 p-4 backdrop-blur-md">
                <PlayCircle className="h-10 w-10 text-white" />
              </div>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
