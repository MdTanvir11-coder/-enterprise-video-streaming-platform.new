import { db } from "@/db";
import { liveStreams, channels } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "@/lib/api-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db
    .select({
      id: liveStreams.id,
      title: liveStreams.title,
      description: liveStreams.description,
      thumbnailUrl: liveStreams.thumbnailUrl,
      status: liveStreams.status,
      streamKey: liveStreams.streamKey,
      scheduledAt: liveStreams.scheduledAt,
      startedAt: liveStreams.startedAt,
      viewerCount: liveStreams.viewerCount,
      channelId: channels.id,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
      channelSubs: channels.subscriberCount,
    })
    .from(liveStreams)
    .innerJoin(channels, eq(channels.id, liveStreams.channelId))
    .where(eq(liveStreams.id, id))
    .limit(1);

  const stream = rows[0];
  if (!stream) return notFound();
  return Response.json({ stream });
}
