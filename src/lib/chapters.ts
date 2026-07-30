import type { Chapter } from "@/components/video/video-player";

const TIME_PATTERN = /(?:^|\n)\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—:]?\s*(.+)/g;

export function parseChapters(description: string | null | undefined): Chapter[] {
  if (!description) return [];
  const chapters: Chapter[] = [];
  let match: RegExpExecArray | null;
  TIME_PATTERN.lastIndex = 0;
  while ((match = TIME_PATTERN.exec(description))) {
    const parts = match[1].split(":").map(Number);
    let seconds = 0;
    if (parts.length === 3) seconds = parts[0] * 3600 + parts[1] * 60 + parts[2];
    else seconds = parts[0] * 60 + parts[1];
    const title = match[2].trim().slice(0, 80);
    if (title) chapters.push({ time: seconds, title });
  }
  return chapters.sort((a, b) => a.time - b.time);
}
