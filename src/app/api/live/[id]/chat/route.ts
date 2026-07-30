import { db } from "@/db";
import { liveChatMessages, users } from "@/db/schema";
import { and, asc, eq, gt } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const since = searchParams.get("since");

  const conditions = [eq(liveChatMessages.streamId, id)];
  if (since) conditions.push(gt(liveChatMessages.createdAt, new Date(since)));

  const rows = await db
    .select({
      id: liveChatMessages.id,
      message: liveChatMessages.message,
      createdAt: liveChatMessages.createdAt,
      userName: users.name,
      userAvatar: users.avatarUrl,
    })
    .from(liveChatMessages)
    .innerJoin(users, eq(users.id, liveChatMessages.userId))
    .where(and(...conditions))
    .orderBy(asc(liveChatMessages.createdAt))
    .limit(100);

  return Response.json({ messages: rows });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;

  const body = await req.json().catch(() => null);
  if (!body?.message) return badRequest("Message required");

  const [message] = await db
    .insert(liveChatMessages)
    .values({ streamId: id, userId: payload.userId, message: body.message })
    .returning();

  const userRows = await db.select().from(users).where(eq(users.id, payload.userId)).limit(1);

  return Response.json({
    message: { ...message, userName: userRows[0]?.name, userAvatar: userRows[0]?.avatarUrl },
  });
}
