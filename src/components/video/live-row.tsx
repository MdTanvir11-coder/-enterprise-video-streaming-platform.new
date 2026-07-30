"use client";

import Link from "next/link";
import { Radio } from "lucide-react";
import type { LiveStreamData } from "@/types";
import { formatCompactNumber } from "@/lib/utils";

export function LiveRow({ streams }: { streams: LiveStreamData[] }) {
  if (!streams.length) return null;
  return (
    <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
      {streams.map((stream) => (
        <Link
          key={stream.id}
          href={`/live/${stream.id}`}
          className="group flex w-72 shrink-0 flex-col gap-2 rounded-xl"
        >
          <div className="relative aspect-video overflow-hidden rounded-xl bg-black/10 dark:bg-white/5">
            {stream.thumbnailUrl && (
              <img
                src={stream.thumbnailUrl}
                alt={stream.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            )}
            {stream.status === "live" ? (
              <span className="absolute left-2 top-2 flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                <Radio className="h-2.5 w-2.5" /> Live
              </span>
            ) : (
              <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                Upcoming
              </span>
            )}
            {stream.status === "live" && (
              <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                {formatCompactNumber(stream.viewerCount)} watching
              </span>
            )}
          </div>
          <div className="flex gap-2.5">
            {stream.channelAvatar && (
              <img src={stream.channelAvatar} alt={stream.channelName} className="h-9 w-9 rounded-full" />
            )}
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold">{stream.title}</p>
              <p className="text-xs opacity-60">{stream.channelName}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
