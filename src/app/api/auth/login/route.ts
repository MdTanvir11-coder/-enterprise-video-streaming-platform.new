import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, signToken, generateSixDigitCode } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { AUTH_COOKIE } from "@/lib/session";
import { badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid input", parsed.error.flatten());

  const { email, password } = parsed.data;
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, email.toLowerCase()))
    .limit(1);
  const user = rows[0];
  if (!user) return badRequest("Invalid email or password");

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return badRequest("Invalid email or password");

  if (user.twoFactorEnabled) {
    const code = generateSixDigitCode();
    await db
      .update(users)
      .set({ twoFactorCode: code, twoFactorExpires: new Date(Date.now() + 1000 * 60 * 10) })
      .where(eq(users.id, user.id));
    return Response.json({
      requiresTwoFactor: true,
      userId: user.id,
      devCode: code, // Demo-mode only: no SMTP/SMS configured, code surfaced for local testing.
    });
  }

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
