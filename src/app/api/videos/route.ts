import { db } from "@/db";
import { videos, channels, categories } from "@/db/schema";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { getAuthPayload, unauthorized, badRequest } from "@/lib/api-auth";
import { videoUploadSchema } from "@/lib/validations";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const isShort = searchParams.get("shorts");
  const channelHandle = searchParams.get("channel");
  const q = searchParams.get("q");
  const sort = searchParams.get("sort") || "recent";
  const limit = Math.min(Number(searchParams.get("limit")) || 24, 60);

  const conditions = [eq(videos.visibility, "public"), eq(videos.status, "published")];

  if (isShort === "true") conditions.push(eq(videos.isShort, true));
  if (isShort === "false") conditions.push(eq(videos.isShort, false));
  if (q) {
    conditions.push(
      or(ilike(videos.title, `%${q}%`), ilike(videos.description, `%${q}%`))!
    );
  }

  let categoryId: string | undefined;
  if (category) {
    const cat = await db.select().from(categories).where(eq(categories.slug, category)).limit(1);
    if (cat[0]) categoryId = cat[0].id;
  }
  if (categoryId) conditions.push(eq(videos.categoryId, categoryId));

  let channelId: string | undefined;
  if (channelHandle) {
    const ch = await db.select().from(channels).where(eq(channels.handle, channelHandle)).limit(1);
    if (ch[0]) channelId = ch[0].id;
    else return Response.json({ videos: [] });
  }
  if (channelId) conditions.push(eq(videos.channelId, channelId));

  const orderBy =
    sort === "popular"
      ? desc(videos.views)
      : sort === "oldest"
      ? videos.createdAt
      : desc(videos.createdAt);

  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      thumbnailUrl: videos.thumbnailUrl,
      videoUrl: videos.videoUrl,
      duration: videos.duration,
      views: videos.views,
      likes: videos.likes,
      isShort: videos.isShort,
      isLive: videos.isLive,
      createdAt: videos.createdAt,
      channelId: channels.id,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
    })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(limit);

  return Response.json({ videos: rows });
}

export async function POST(req: Request) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();

  const body = await req.json().catch(() => null);
  const parsed = videoUploadSchema.safeParse(body);
  if (!parsed.success) return badRequest("Invalid input", parsed.error.flatten());

  const channelRows = await db
    .select()
    .from(channels)
    .where(eq(channels.userId, payload.userId))
    .limit(1);
  const channel = channelRows[0];
  if (!channel) return badRequest("You need a channel to upload videos");

  if (!body.videoUrl) return badRequest("Missing video file URL");

  const tags = (parsed.data.tags || "")
    .split(",")
    .map((t: string) => t.trim())
    .filter(Boolean);

  const isScheduled = Boolean(parsed.data.scheduledAt);

  const [video] = await db
    .insert(videos)
    .values({
      channelId: channel.id,
      title: parsed.data.title,
      description: parsed.data.description,
      videoUrl: body.videoUrl,
      thumbnailUrl: body.thumbnailUrl || null,
      duration: body.duration || 0,
      categoryId: parsed.data.categoryId || null,
      tags,
      visibility: parsed.data.visibility,
      status: isScheduled ? "scheduled" : "published",
      scheduledAt: isScheduled ? new Date(parsed.data.scheduledAt as string) : null,
      isShort: parsed.data.isShort,
    })
    .returning();

  return Response.json({ video });
}
