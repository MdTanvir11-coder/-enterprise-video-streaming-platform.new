import { db } from "@/db";
import { channels, playlists, playlistItems, videos } from "@/db/schema";
import { and, count, eq } from "drizzle-orm";
import { notFound } from "@/lib/api-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return notFound();

  const lists = await db
    .select()
    .from(playlists)
    .where(and(eq(playlists.channelId, channel.id), eq(playlists.visibility, "public")));

  const result = [];
  for (const list of lists) {
    const itemCount = await db
      .select({ value: count() })
      .from(playlistItems)
      .where(eq(playlistItems.playlistId, list.id));
    result.push({ ...list, videoCount: itemCount[0]?.value ?? 0 });
  }

  return Response.json({ playlists: result });
}
