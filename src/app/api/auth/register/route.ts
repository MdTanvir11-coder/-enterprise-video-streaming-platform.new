import { db } from "@/db";
import { users, channels } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { hashPassword, signToken, generateToken } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { AUTH_COOKIE } from "@/lib/session";
import { sendDevEmail } from "@/lib/mailer";
import { badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return badRequest("Invalid input", parsed.error.flatten());
  }
  const { name, email, password, handle } = parsed.data;

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);
  if (existing.length) {
    return badRequest("An account with this email already exists");
  }

  const existingHandle = await db
    .select({ id: channels.id })
    .from(channels)
    .where(eq(channels.handle, handle.toLowerCase()))
    .limit(1);
  if (existingHandle.length) {
    return badRequest("This channel handle is already taken");
  }

  const passwordHash = await hashPassword(password);
  const verifyToken = generateToken(24);

  const [user] = await db
    .insert(users)
    .values({
      name,
      email: email.toLowerCase(),
      passwordHash,
      verifyToken,
      verifyTokenExpires: new Date(Date.now() + 1000 * 60 * 60 * 24),
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
    })
    .returning();

  const [channel] = await db
    .insert(channels)
    .values({
      userId: user.id,
      handle: handle.toLowerCase(),
      name,
      avatarUrl: user.avatarUrl,
      bannerUrl: `https://picsum.photos/seed/${handle}-banner/1200/300`,
    })
    .returning();

  sendDevEmail(
    user.email,
    "Verify your StreamVerse account",
    `Welcome to StreamVerse! Verify your email using this link: /verify-email?token=${verifyToken}`
  );

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  const response = Response.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    channel: { handle: channel.handle, name: channel.name },
    devVerifyToken: verifyToken,
  });
  response.headers.set(
    "Set-Cookie",
    `${AUTH_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
  );
  return response;
}
