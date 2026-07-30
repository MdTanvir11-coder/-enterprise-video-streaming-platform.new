import { db } from "@/db";
import { playlists, playlistItems, videos, channels } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden } from "@/lib/api-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db
    .select({
      id: playlists.id,
      title: playlists.title,
      description: playlists.description,
      visibility: playlists.visibility,
      isCollaborative: playlists.isCollaborative,
      thumbnailUrl: playlists.thumbnailUrl,
      createdAt: playlists.createdAt,
      channelId: channels.id,
      channelHandle: channels.handle,
      channelName: channels.name,
    })
    .from(playlists)
    .innerJoin(channels, eq(channels.id, playlists.channelId))
    .where(eq(playlists.id, id))
    .limit(1);

  const playlist = rows[0];
  if (!playlist) return notFound();

  const items = await db
    .select({
      id: videos.id,
      title: videos.title,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      views: videos.views,
      channelName: channels.name,
      channelHandle: channels.handle,
      position: playlistItems.position,
      createdAt: videos.createdAt,
    })
    .from(playlistItems)
    .innerJoin(videos, eq(videos.id, playlistItems.videoId))
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(playlistItems.playlistId, id))
    .orderBy(asc(playlistItems.position));

  return Response.json({ playlist, items });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const rows = await db
    .select({ userId: channels.userId })
    .from(playlists)
    .innerJoin(channels, eq(channels.id, playlists.channelId))
    .where(eq(playlists.id, id))
    .limit(1);
  if (!rows[0]) return notFound();
  if (rows[0].userId !== payload.userId && payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => ({}));
  const allowed: Record<string, unknown> = {};
  for (const key of ["title", "description", "visibility", "isCollaborative", "thumbnailUrl"]) {
    if (key in body) allowed[key] = body[key];
  }

  const [updated] = await db.update(playlists).set(allowed).where(eq(playlists.id, id)).returning();
  return Response.json({ playlist: updated });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const rows = await db
    .select({ userId: channels.userId })
    .from(playlists)
    .innerJoin(channels, eq(channels.id, playlists.channelId))
    .where(eq(playlists.id, id))
    .limit(1);
  if (!rows[0]) return notFound();
  if (rows[0].userId !== payload.userId && payload.role !== "admin") return forbidden();

  await db.delete(playlists).where(eq(playlists.id, id));
  return Response.json({ ok: true });
}
