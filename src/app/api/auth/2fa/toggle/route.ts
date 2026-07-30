import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const body = await req.json().catch(() => null);
  const enabled = Boolean(body?.enabled);

  await db.update(users).set({ twoFactorEnabled: enabled }).where(eq(users.id, payload.userId));
  return Response.json({ ok: true, enabled });
}

export async function GET() {
  return badRequest("Use POST");
}
