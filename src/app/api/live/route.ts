import { db } from "@/db";
import { liveStreams, channels } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";
import { generateToken } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const rows = await db
    .select({
      id: liveStreams.id,
      title: liveStreams.title,
      description: liveStreams.description,
      thumbnailUrl: liveStreams.thumbnailUrl,
      status: liveStreams.status,
      scheduledAt: liveStreams.scheduledAt,
      startedAt: liveStreams.startedAt,
      viewerCount: liveStreams.viewerCount,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
    })
    .from(liveStreams)
    .innerJoin(channels, eq(channels.id, liveStreams.channelId))
    .orderBy(desc(liveStreams.viewerCount));

  const filtered = status ? rows.filter((r) => r.status === status) : rows;
  return Response.json({ streams: filtered });
}

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const channelRows = await db.select().from(channels).where(eq(channels.userId, payload.userId)).limit(1);
  const channel = channelRows[0];
  if (!channel) return badRequest("You need a channel to go live");

  const body = await req.json().catch(() => ({}));
  if (!body?.title) return badRequest("Title required");

  const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;

  const [stream] = await db
    .insert(liveStreams)
    .values({
      channelId: channel.id,
      title: body.title,
      description: body.description || "",
      thumbnailUrl: body.thumbnailUrl || `https://picsum.photos/seed/live-${Date.now()}/640/360`,
      streamKey: generateToken(20),
      status: scheduledAt ? "scheduled" : "live",
      scheduledAt,
      startedAt: scheduledAt ? null : new Date(),
      viewerCount: scheduledAt ? 0 : Math.floor(Math.random() * 200),
    })
    .returning();

  return Response.json({ stream });
}
