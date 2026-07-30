import { db } from "@/db";
import { users, channels } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, forbidden, badRequest } from "@/lib/api-auth";

async function requireAdmin() {
  const payload = await getAuthPayload();
  if (!payload) return { error: unauthorized() };
  if (payload.role !== "admin") return { error: forbidden() };
  return { payload };
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      emailVerified: users.emailVerified,
      createdAt: users.createdAt,
      channelHandle: channels.handle,
      channelSubs: channels.subscriberCount,
    })
    .from(users)
    .leftJoin(channels, eq(channels.userId, users.id))
    .orderBy(desc(users.createdAt));

  return Response.json({ users: rows });
}

export async function PATCH(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json().catch(() => null);
  if (!body?.userId || !body?.role) return badRequest("userId and role required");

  const [updated] = await db
    .update(users)
    .set({ role: body.role })
    .where(eq(users.id, body.userId))
    .returning();

  return Response.json({ user: updated });
}
