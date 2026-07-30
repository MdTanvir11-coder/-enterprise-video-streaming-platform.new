import { db } from "@/db";
import { notifications } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, payload.userId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);

  return Response.json({ notifications: rows });
}

export async function PATCH() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, payload.userId));
  return Response.json({ ok: true });
}
