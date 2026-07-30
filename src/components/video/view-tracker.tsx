"use client";

import { useEffect, useRef } from "react";

export function ViewTracker({ videoId }: { videoId: string }) {
  const tracked = useRef(false);

  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    fetch(`/api/videos/${videoId}/view`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ progressSeconds: 0 }),
    }).catch(() => {});
  }, [videoId]);

  return null;
}
