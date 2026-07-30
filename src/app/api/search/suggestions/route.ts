import { db } from "@/db";
import { videos, channels } from "@/db/schema";
import { ilike, or } from "drizzle-orm";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  if (!q) return Response.json({ suggestions: [] });

  const videoTitles = await db
    .select({ title: videos.title })
    .from(videos)
    .where(ilike(videos.title, `%${q}%`))
    .limit(6);

  const channelNames = await db
    .select({ name: channels.name, handle: channels.handle })
    .from(channels)
    .where(or(ilike(channels.name, `%${q}%`), ilike(channels.handle, `%${q}%`)))
    .limit(4);

  const suggestions = [
    ...videoTitles.map((v) => ({ label: v.title, type: "video" as const })),
    ...channelNames.map((c) => ({ label: c.name, type: "channel" as const, handle: c.handle })),
  ];

  return Response.json({ suggestions: suggestions.slice(0, 8) });
}
