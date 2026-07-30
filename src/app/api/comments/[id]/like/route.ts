import { db } from "@/db";
import { comments, commentLikes } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound } from "@/lib/api-auth";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const commentRows = await db.select().from(comments).where(eq(comments.id, id)).limit(1);
  if (!commentRows[0]) return notFound();

  const existing = await db
    .select()
    .from(commentLikes)
    .where(and(eq(commentLikes.commentId, id), eq(commentLikes.userId, payload.userId)))
    .limit(1);

  let liked: boolean;
  if (existing[0]) {
    await db.delete(commentLikes).where(eq(commentLikes.id, existing[0].id));
    await db.update(comments).set({ likes: sql`greatest(${comments.likes} - 1, 0)` }).where(eq(comments.id, id));
    liked = false;
  } else {
    await db.insert(commentLikes).values({ commentId: id, userId: payload.userId });
    await db.update(comments).set({ likes: sql`${comments.likes} + 1` }).where(eq(comments.id, id));
    liked = true;
  }

  const updated = await db.select().from(comments).where(eq(comments.id, id)).limit(1);
  return Response.json({ likes: updated[0].likes, liked });
}
