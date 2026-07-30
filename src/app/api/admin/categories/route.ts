import { db } from "@/db";
import { categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, forbidden, badRequest } from "@/lib/api-auth";
import { slugify } from "@/lib/utils";

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.name) return badRequest("Name required");

  const [category] = await db
    .insert(categories)
    .values({ name: body.name, slug: slugify(body.name), icon: body.icon || "Sparkles" })
    .returning();

  return Response.json({ category });
}

export async function DELETE(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return badRequest("id required");

  await db.delete(categories).where(eq(categories.id, id));
  return Response.json({ ok: true });
}
