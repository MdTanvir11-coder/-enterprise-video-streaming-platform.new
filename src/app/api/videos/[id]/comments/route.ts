import { db } from "@/db";
import { comments, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";
import { commentSchema } from "@/lib/validations";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db
    .select({
      id: comments.id,
      content: comments.content,
      likes: comments.likes,
      pinned: comments.pinned,
      hearted: comments.hearted,
      parentId: comments.parentId,
      createdAt: comments.createdAt,
      userId: users.id,
      userName: users.name,
      userAvatar: users.avatarUrl,
    })
    .from(comments)
    .innerJoin(users, eq(users.id, comments.userId))
    .where(eq(comments.videoId, id))
    .orderBy(desc(comments.pinned), desc(comments.createdAt));

  return Response.json({ comments: rows });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const body = await req.json().catch(() => null);
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid input", parsed.error.flatten());

  const [comment] = await db
    .insert(comments)
    .values({
      videoId: id,
      userId: payload.userId,
      content: parsed.data.content,
      parentId: parsed.data.parentId || null,
    })
    .returning();

  const userRows = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);

  return Response.json({
    comment: {
      ...comment,
      userName: userRows[0]?.name,
      userAvatar: userRows[0]?.avatarUrl,
    },
  });
}
