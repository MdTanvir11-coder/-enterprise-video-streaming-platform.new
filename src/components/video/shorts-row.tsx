"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import type { VideoCardData } from "@/types";
import { formatCompactNumber } from "@/lib/utils";

export function ShortsRow({ shorts }: { shorts: VideoCardData[] }) {
  if (!shorts.length) return null;
  return (
    <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
      {shorts.map((short) => (
        <Link
          key={short.id}
          href={`/shorts/${short.id}`}
          className="group relative aspect-[9/16] w-36 shrink-0 overflow-hidden rounded-2xl bg-black/10 sm:w-44 dark:bg-white/5"
        >
          {short.thumbnailUrl && (
            <img
              src={short.thumbnailUrl}
              alt={short.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              loading="lazy"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5">
            <Play className="h-3 w-3 fill-white text-white" />
          </div>
          <div className="absolute inset-x-0 bottom-0 p-2.5">
            <p className="line-clamp-2 text-xs font-semibold text-white">{short.title}</p>
            <p className="mt-1 text-[10px] text-white/70">{formatCompactNumber(short.views)} views</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
