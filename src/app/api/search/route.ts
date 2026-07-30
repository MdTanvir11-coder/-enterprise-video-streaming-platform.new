import { db } from "@/db";
import { videos, channels } from "@/db/schema";
import { and, desc, eq, ilike, or } from "drizzle-orm";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const sort = searchParams.get("sort") || "relevance";
  const type = searchParams.get("type") || "all"; // all | video | short | channel
  const duration = searchParams.get("duration") || "any"; // any | short | medium | long

  if (!q) return Response.json({ videos: [], channels: [] });

  const conditions = [
    eq(videos.visibility, "public"),
    eq(videos.status, "published"),
    or(ilike(videos.title, `%${q}%`), ilike(videos.description, `%${q}%`))!,
  ];
  if (type === "video") conditions.push(eq(videos.isShort, false));
  if (type === "short") conditions.push(eq(videos.isShort, true));

  const orderBy = sort === "date" ? desc(videos.createdAt) : sort === "views" ? desc(videos.views) : desc(videos.views);

  let videoRows = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      views: videos.views,
      isShort: videos.isShort,
      createdAt: videos.createdAt,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
    })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(and(...conditions))
    .orderBy(orderBy)
    .limit(40);

  if (duration === "short") videoRows = videoRows.filter((v) => v.duration < 240);
  if (duration === "medium") videoRows = videoRows.filter((v) => v.duration >= 240 && v.duration <= 1200);
  if (duration === "long") videoRows = videoRows.filter((v) => v.duration > 1200);

  const channelRows =
    type === "all" || type === "channel"
      ? await db
          .select()
          .from(channels)
          .where(or(ilike(channels.name, `%${q}%`), ilike(channels.handle, `%${q}%`)))
          .limit(6)
      : [];

  return Response.json({ videos: videoRows, channels: channelRows });
}
