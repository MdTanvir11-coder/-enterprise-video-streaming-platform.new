import { db } from "@/db";
import { videos, channels } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const channelRows = await db.select().from(channels).where(eq(channels.userId, payload.userId)).limit(1);
  const channel = channelRows[0];
  if (!channel) return badRequest("No channel found for this account");

  const rows = await db
    .select()
    .from(videos)
    .where(eq(videos.channelId, channel.id))
    .orderBy(desc(videos.createdAt));

  return Response.json({ videos: rows, channel });
}
