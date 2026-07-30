import { db } from "@/db";
import { playlists, playlistItems, channels } from "@/db/schema";
import { and, count, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden, badRequest } from "@/lib/api-auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

  const body = await req.json().catch(() => null);
  if (!body?.videoId) return badRequest("videoId required");

  const countRows = await db
    .select({ value: count() })
    .from(playlistItems)
    .where(eq(playlistItems.playlistId, id));

  await db
    .insert(playlistItems)
    .values({ playlistId: id, videoId: body.videoId, position: countRows[0]?.value ?? 0 })
    .onConflictDoNothing();

  return Response.json({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId");
  if (!videoId) return badRequest("videoId required");

  const rows = await db
    .select({ userId: channels.userId })
    .from(playlists)
    .innerJoin(channels, eq(channels.id, playlists.channelId))
    .where(eq(playlists.id, id))
    .limit(1);
  if (!rows[0]) return notFound();
  if (rows[0].userId !== payload.userId && payload.role !== "admin") return forbidden();

  await db
    .delete(playlistItems)
    .where(and(eq(playlistItems.playlistId, id), eq(playlistItems.videoId, videoId)));

  return Response.json({ ok: true });
}
