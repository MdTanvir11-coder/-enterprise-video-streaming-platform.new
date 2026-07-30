import { db } from "@/db";
import { videos, watchHistory } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { getAuthPayload } from "@/lib/api-auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json().catch(() => ({}));

  await db
    .update(videos)
    .set({ views: sql`${videos.views} + 1` })
    .where(eq(videos.id, id));

  const payload = await getAuthPayload();
  if (payload) {
    const existing = await db
      .select()
      .from(watchHistory)
      .where(eq(watchHistory.userId, payload.userId))
      .limit(200);
    const match = existing.find((h) => h.videoId === id);
    if (match) {
      await db
        .update(watchHistory)
        .set({ progressSeconds: body.progressSeconds || 0, watchedAt: new Date() })
        .where(eq(watchHistory.id, match.id));
    } else {
      await db.insert(watchHistory).values({
        userId: payload.userId,
        videoId: id,
        progressSeconds: body.progressSeconds || 0,
      });
    }
  }

  return Response.json({ ok: true });
}
