import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { signToken } from "@/lib/auth";
import { AUTH_COOKIE } from "@/lib/session";
import { badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const userId = body?.userId as string | undefined;
  const code = body?.code as string | undefined;
  if (!userId || !code) return badRequest("Missing userId or code");

  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const user = rows[0];
  if (!user) return badRequest("Invalid session");

  if (
    !user.twoFactorCode ||
    user.twoFactorCode !== code ||
    !user.twoFactorExpires ||
    user.twoFactorExpires < new Date()
  ) {
    return badRequest("Invalid or expired code");
  }

  await db
    .update(users)
    .set({ twoFactorCode: null, twoFactorExpires: null })
    .where(eq(users.id, user.id));

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  const response = Response.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  response.headers.set(
    "Set-Cookie",
    `${AUTH_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
  );
  return response;
}
