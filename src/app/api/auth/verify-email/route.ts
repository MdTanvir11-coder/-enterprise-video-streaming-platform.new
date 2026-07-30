import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const token = body?.token as string | undefined;
  if (!token) return badRequest("Missing token");

  const rows = await db
    .select()
    .from(users)
    .where(and(eq(users.verifyToken, token), gt(users.verifyTokenExpires, new Date())))
    .limit(1);
  const user = rows[0];
  if (!user) return badRequest("This verification link is invalid or has expired");

  await db
    .update(users)
    .set({ emailVerified: true, verifyToken: null, verifyTokenExpires: null })
    .where(eq(users.id, user.id));

  return Response.json({ ok: true });
}
