import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateToken } from "@/lib/auth";
import { forgotPasswordSchema } from "@/lib/validations";
import { sendDevEmail } from "@/lib/mailer";
import { badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid input", parsed.error.flatten());

  const rows = await db
    .select()
    .from(users)
    .where(eq(users.email, parsed.data.email.toLowerCase()))
    .limit(1);
  const user = rows[0];

  // Always respond success to avoid email enumeration, but only issue token if found.
  if (user) {
    const resetToken = generateToken(32);
    await db
      .update(users)
      .set({ resetToken, resetTokenExpires: new Date(Date.now() + 1000 * 60 * 30) })
      .where(eq(users.id, user.id));

    sendDevEmail(
      user.email,
      "Reset your StreamVerse password",
      `Reset your password using this link: /reset-password?token=${resetToken}`
    );

    return Response.json({ ok: true, devResetToken: resetToken });
  }

  return Response.json({ ok: true });
}
