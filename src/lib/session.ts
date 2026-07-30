import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { db } from "@/db";
import { users, channels } from "@/db/schema";
import { eq } from "drizzle-orm";

export const AUTH_COOKIE = "streamverse_token";

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      avatarUrl: users.avatarUrl,
      role: users.role,
      emailVerified: users.emailVerified,
      twoFactorEnabled: users.twoFactorEnabled,
      channelId: channels.id,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
    })
    .from(users)
    .leftJoin(channels, eq(channels.userId, users.id))
    .where(eq(users.id, payload.userId))
    .limit(1);

  return rows[0] ?? null;
}

export type SessionUser = NonNullable<Awaited<ReturnType<typeof getSessionUser>>>;
