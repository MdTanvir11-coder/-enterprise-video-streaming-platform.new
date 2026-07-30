import { db } from "@/db";
import { users, videos, channels, reports, liveStreams } from "@/db/schema";
import { count, eq, sum } from "drizzle-orm";
import { getAuthPayload, unauthorized, forbidden } from "@/lib/api-auth";

export async function GET() {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  if (payload.role !== "admin") return forbidden();

  const [userCount] = await db.select({ value: count() }).from(users);
  const [videoCount] = await db.select({ value: count() }).from(videos);
  const [channelCount] = await db.select({ value: count() }).from(channels);
  const [pendingReports] = await db
    .select({ value: count() })
    .from(reports)
    .where(eq(reports.status, "pending"));
  const [liveCount] = await db.select({ value: count() }).from(liveStreams).where(eq(liveStreams.status, "live"));
  const viewsSum = await db.select({ value: sum(videos.views) }).from(videos);

  return Response.json({
    users: userCount.value,
    videos: videoCount.value,
    channels: channelCount.value,
    pendingReports: pendingReports.value,
    liveStreams: liveCount.value,
    totalViews: Number(viewsSum[0]?.value ?? 0),
  });
}
