import { db } from "@/db";
import { channels, videos } from "@/db/schema";
import { and, count, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden } from "@/lib/api-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return notFound("Channel not found");

  const videoCountRows = await db
    .select({ value: count() })
    .from(videos)
    .where(and(eq(videos.channelId, channel.id), eq(videos.visibility, "public")));

  return Response.json({ channel: { ...channel, videoCount: videoCountRows[0]?.value ?? 0 } });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { handle } = await params;

  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return notFound();
  if (channel.userId !== payload.userId && payload.role !== "admin") return forbidden();

  const body = await req.json().catch(() => ({}));
  const allowed: Record<string, unknown> = {};
  for (const key of ["name", "description", "avatarUrl", "bannerUrl"]) {
    if (key in body) allowed[key] = body[key];
  }

  const [updated] = await db
    .update(channels)
    .set(allowed)
    .where(eq(channels.id, channel.id))
    .returning();

  return Response.json({ channel: updated });
}
