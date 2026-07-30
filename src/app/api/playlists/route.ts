import { db } from "@/db";
import { playlists, channels, playlistItems } from "@/db/schema";
import { count, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";
import { playlistSchema } from "@/lib/validations";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const channelRows = await db.select().from(channels).where(eq(channels.userId, payload.userId)).limit(1);
  const channel = channelRows[0];
  if (!channel) return Response.json({ playlists: [] });

  const lists = await db.select().from(playlists).where(eq(playlists.channelId, channel.id));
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

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const body = await req.json().catch(() => null);
  const parsed = playlistSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid input", parsed.error.flatten());

  const channelRows = await db.select().from(channels).where(eq(channels.userId, payload.userId)).limit(1);
  const channel = channelRows[0];
  if (!channel) return badRequest("You need a channel to create playlists");

  const [playlist] = await db
    .insert(playlists)
    .values({
      channelId: channel.id,
      title: parsed.data.title,
      description: parsed.data.description,
      visibility: parsed.data.visibility,
      isCollaborative: parsed.data.isCollaborative,
    })
    .returning();

  return Response.json({ playlist });
}
