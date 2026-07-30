import { db } from "@/db";
import { watchLater, videos, channels } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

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
      createdAt: videos.createdAt,
      channelName: channels.name,
      channelHandle: channels.handle,
      addedAt: watchLater.addedAt,
    })
    .from(watchLater)
    .innerJoin(videos, eq(videos.id, watchLater.videoId))
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(watchLater.userId, payload.userId))
    .orderBy(desc(watchLater.addedAt));

  return Response.json({ videos: rows });
}

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const body = await req.json().catch(() => null);
  if (!body?.videoId) return badRequest("videoId required");

  await db
    .insert(watchLater)
    .values({ userId: payload.userId, videoId: body.videoId })
    .onConflictDoNothing();

  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId");
  if (!videoId) return badRequest("videoId required");

  await db
    .delete(watchLater)
    .where(and(eq(watchLater.userId, payload.userId), eq(watchLater.videoId, videoId)));

  return Response.json({ ok: true });
}
