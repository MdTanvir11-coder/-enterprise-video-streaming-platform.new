import { db } from "@/db";
import { comments, videos, channels } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden } from "@/lib/api-auth";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const rows = await db
    .select({ commentId: comments.id, hearted: comments.hearted, channelOwner: channels.userId })
    .from(comments)
    .innerJoin(videos, eq(videos.id, comments.videoId))
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(comments.id, id))
    .limit(1);

  const row = rows[0];
  if (!row) return notFound();
  if (row.channelOwner !== payload.userId && payload.role !== "admin") return forbidden();

  const [updated] = await db
    .update(comments)
    .set({ hearted: !row.hearted })
    .where(eq(comments.id, id))
    .returning();

  return Response.json({ hearted: updated.hearted });
}
