import { db } from "@/db";
import { videos, videoLikes } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const type = body?.type as "like" | "dislike" | undefined;
  if (type !== "like" && type !== "dislike") return badRequest("Invalid type");

  const existing = await db
    .select()
    .from(videoLikes)
    .where(and(eq(videoLikes.videoId, id), eq(videoLikes.userId, payload.userId)))
    .limit(1);

  const videoRows = await db.select().from(videos).where(eq(videos.id, id)).limit(1);
  const video = videoRows[0];
  if (!video) return badRequest("Video not found");

  let likes = video.likes;
  let dislikes = video.dislikes;
  let userState: "like" | "dislike" | null = type;

  if (existing[0]) {
    if (existing[0].type === type) {
      // toggle off
      await db.delete(videoLikes).where(eq(videoLikes.id, existing[0].id));
      if (type === "like") likes = Math.max(0, likes - 1);
      else dislikes = Math.max(0, dislikes - 1);
      userState = null;
    } else {
      await db.update(videoLikes).set({ type }).where(eq(videoLikes.id, existing[0].id));
      if (type === "like") {
        likes += 1;
        dislikes = Math.max(0, dislikes - 1);
      } else {
        dislikes += 1;
        likes = Math.max(0, likes - 1);
      }
    }
  } else {
    await db.insert(videoLikes).values({ videoId: id, userId: payload.userId, type });
    if (type === "like") likes += 1;
    else dislikes += 1;
  }

  await db.update(videos).set({ likes, dislikes }).where(eq(videos.id, id));

  return Response.json({ likes, dislikes, userState });
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getAuthPayload();
  const { id } = await params;
  if (!payload) return Response.json({ userState: null });
  const existing = await db
    .select()
    .from(videoLikes)
    .where(and(eq(videoLikes.videoId, id), eq(videoLikes.userId, payload.userId)))
    .limit(1);
  return Response.json({ userState: existing[0]?.type ?? null });
}
