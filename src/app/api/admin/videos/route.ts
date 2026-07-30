import { db } from "@/db";
import { videos, channels } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, forbidden, badRequest } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      thumbnailUrl: videos.thumbnailUrl,
      visibility: videos.visibility,
      status: videos.status,
      views: videos.views,
      isShort: videos.isShort,
      createdAt: videos.createdAt,
      channelName: channels.name,
      channelHandle: channels.handle,
    })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .orderBy(desc(videos.createdAt))
    .limit(200);

  return Response.json({ videos: rows });
}

export async function PATCH(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.videoId || !body?.visibility) return badRequest("videoId and visibility required");

  const [updated] = await db
    .update(videos)
    .set({ visibility: body.visibility })
    .where(eq(videos.id, body.videoId))
    .returning();

  return Response.json({ video: updated });
}

export async function DELETE(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId");
  if (!videoId) return badRequest("videoId required");

  await db.delete(videos).where(eq(videos.id, videoId));
  return Response.json({ ok: true });
}
