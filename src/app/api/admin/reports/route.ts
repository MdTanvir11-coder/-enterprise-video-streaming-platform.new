import { db } from "@/db";
import { reports, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, forbidden, badRequest } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const rows = await db
    .select({
      id: reports.id,
      targetType: reports.targetType,
      targetId: reports.targetId,
      reason: reports.reason,
      status: reports.status,
      createdAt: reports.createdAt,
      reporterName: users.name,
    })
    .from(reports)
    .innerJoin(users, eq(users.id, reports.reporterId))
    .orderBy(desc(reports.createdAt));

  return Response.json({ reports: rows });
}

export async function PATCH(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.reportId || !body?.status) return badRequest("reportId and status required");

  const [updated] = await db
    .update(reports)
    .set({ status: body.status })
    .where(eq(reports.id, body.reportId))
    .returning();

  return Response.json({ report: updated });
}
