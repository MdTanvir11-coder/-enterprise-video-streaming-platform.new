import { db } from "@/db";
import { adCampaigns } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, forbidden, badRequest } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const rows = await db.select().from(adCampaigns).orderBy(desc(adCampaigns.createdAt));
  return Response.json({ ads: rows });
}

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.name || !body?.advertiser) return badRequest("name and advertiser required");

  const [ad] = await db
    .insert(adCampaigns)
    .values({
      name: body.name,
      advertiser: body.advertiser,
      imageUrl: body.imageUrl || null,
      targetUrl: body.targetUrl || null,
      budget: body.budget || "0",
    })
    .returning();

  return Response.json({ ad });
}

export async function PATCH(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.adId || !body?.status) return badRequest("adId and status required");

  const [updated] = await db
    .update(adCampaigns)
    .set({ status: body.status })
    .where(eq(adCampaigns.id, body.adId))
    .returning();

  return Response.json({ ad: updated });
}
