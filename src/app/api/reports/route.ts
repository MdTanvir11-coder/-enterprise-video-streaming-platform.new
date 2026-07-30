import { db } from "@/db";
import { reports } from "@/db/schema";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const body = await req.json().catch(() => null);
  if (!body?.targetType || !body?.targetId || !body?.reason) {
    return badRequest("targetType, targetId and reason are required");
  }

  const [report] = await db
    .insert(reports)
    .values({
      reporterId: payload.userId,
      targetType: body.targetType,
      targetId: body.targetId,
      reason: body.reason,
    })
    .returning();

  return Response.json({ report });
}
