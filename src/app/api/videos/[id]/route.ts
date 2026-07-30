import { db } from "@/db";
import { videos, channels, categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden } from "@/lib/api-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      videoUrl: videos.videoUrl,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      views: videos.views,
      likes: videos.likes,
      dislikes: videos.dislikes,
      tags: videos.tags,
      visibility: videos.visibility,
      status: videos.status,
      isShort: videos.isShort,
      isLive: videos.isLive,
      createdAt: videos.createdAt,
      categoryName: categories.name,
      channelId: channels.id,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
      channelSubs: channels.subscriberCount,
    })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .leftJoin(categories, eq(categories.id, videos.categoryId))
    .where(eq(videos.id, id))
    .limit(1);

  const video = rows[0];
  if (!video) return notFound("Video not found");
  return Response.json({ video });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const owns = await db
    .select({ userId: channels.userId })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(videos.id, id))
    .limit(1);
  if (!owns[0]) return notFound();
  if (owns[0].userId !== payload.userId && payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => ({}));
  const allowed: Record<string, unknown> = {};
  for (const key of ["title", "description", "visibility", "thumbnailUrl", "categoryId"]) {
    if (key in body) allowed[key] = body[key];
  }
  allowed.updatedAt = new Date();

  const [video] = await db.update(videos).set(allowed).where(eq(videos.id, id)).returning();
  return Response.json({ video });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const owns = await db
    .select({ userId: channels.userId })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(videos.id, id))
    .limit(1);
  if (!owns[0]) return notFound();
  if (owns[0].userId !== payload.userId && payload.role !== "admin") return forbidden();

  await db.delete(videos).where(eq(videos.id, id));
  return Response.json({ ok: true });
}
