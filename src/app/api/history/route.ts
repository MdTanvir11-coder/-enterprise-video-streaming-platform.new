import { db } from "@/db";
import { watchHistory, videos, channels } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      views: videos.views,
      channelName: channels.name,
      channelHandle: channels.handle,
      watchedAt: watchHistory.watchedAt,
      progressSeconds: watchHistory.progressSeconds,
    })
    .from(watchHistory)
    .innerJoin(videos, eq(videos.id, watchHistory.videoId))
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(watchHistory.userId, payload.userId))
    .orderBy(desc(watchHistory.watchedAt))
    .limit(100);

  return Response.json({ history: rows });
}

export async function DELETE() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  await db.delete(watchHistory).where(eq(watchHistory.userId, payload.userId));
  return Response.json({ ok: true });
}
