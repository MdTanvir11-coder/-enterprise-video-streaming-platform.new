import { db } from "@/db";
import { notifications } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden } from "@/lib/api-auth";

export async function PATCH(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const rows = await db.select().from(notifications).where(eq(notifications.id, id)).limit(1);
  if (!rows[0]) return notFound();
  if (rows[0].userId !== payload.userId) return forbidden();

  const [updated] = await db
    .update(notifications)
    .set({ isRead: true })
    .where(eq(notifications.id, id))
    .returning();

  return Response.json({ notification: updated });
}
