import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { hashPassword } from "@/lib/auth";
import { resetPasswordSchema } from "@/lib/validations";
import { badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid input", parsed.error.flatten());

  const rows = await db
    .select()
    .from(users)
    .where(and(eq(users.resetToken, parsed.data.token), gt(users.resetTokenExpires, new Date())))
    .limit(1);
  const user = rows[0];
  if (!user) return badRequest("This reset link is invalid or has expired");

  const passwordHash = await hashPassword(parsed.data.password);
  await db
    .update(users)
    .set({ passwordHash, resetToken: null, resetTokenExpires: null })
    .where(eq(users.id, user.id));

  return Response.json({ ok: true });
}
