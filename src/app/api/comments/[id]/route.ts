import { db } from "@/db";
import { comments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden, badRequest } from "@/lib/api-auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const rows = await db.select().from(comments).where(eq(comments.id, id)).limit(1);
  const comment = rows[0];
  if (!comment) return notFound();
  if (comment.userId !== payload.userId && payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.content) return badRequest("Content required");

  const [updated] = await db
    .update(comments)
    .set({ content: body.content, updatedAt: new Date() })
    .where(eq(comments.id, id))
    .returning();

  return Response.json({ comment: updated });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const rows = await db.select().from(comments).where(eq(comments.id, id)).limit(1);
  const comment = rows[0];
  if (!comment) return notFound();
  if (comment.userId !== payload.userId && payload.role !== "admin") return forbidden();

  await db.delete(comments).where(eq(comments.id, id));
  return Response.json({ ok: true });
}
