import { db } from "@/db";
import { comments, videos, channels, users } from "@/db/schema";
import { desc, eq, inArray } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const channelRows = await db.select().from(channels).where(eq(channels.userId, payload.userId)).limit(1);
  const channel = channelRows[0];
  if (!channel) return badRequest("No channel found");

  const channelVideos = await db
    .select({ id: videos.id, title: videos.title })
    .from(videos)
    .where(eq(videos.channelId, channel.id));

  if (!channelVideos.length) return Response.json({ comments: [] });

  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      likes: comments.likes,
      pinned: comments.pinned,
      hearted: comments.hearted,
      createdAt: comments.createdAt,
      videoId: comments.videoId,
      userName: users.name,
      userAvatar: users.avatarUrl,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .where(inArray(comments.videoId, channelVideos.map((v) => v.id)))
    .orderBy(desc(comments.createdAt))
    .limit(100);

  const videoTitleMap = Object.fromEntries(channelVideos.map((v) => [v.id, v.title]));
  const result = rows.map((r) => ({ ...r, videoTitle: videoTitleMap[r.videoId] }));

  return Response.json({ comments: result });
}
