import { db } from "@/db";
import { videos, channels, categories, liveStreams } from "@/db/schema";
import { and, desc, eq, ne, sql } from "drizzle-orm";
import type { VideoCardData, CategoryData, LiveStreamData } from "@/types";

export async function getVideoDetail(id: string) {
  const rows = await db
    .select({
      id: videos.id,
      title: videos.title,
      description: videos.description,
      videoUrl: videos.videoUrl,
      thumbnailUrl: videos.thumbnailUrl,
      duration: videos.duration,
      views: videos.views,
      likes: videos.likes,
      dislikes: videos.dislikes,
      tags: videos.tags,
      visibility: videos.visibility,
      isShort: videos.isShort,
      isLive: videos.isLive,
      createdAt: videos.createdAt,
      channelId: channels.id,
      channelUserId: channels.userId,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
      channelSubs: channels.subscriberCount,
    })
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(eq(videos.id, id))
    .limit(1);
  return rows[0] ?? null;
}

export async function getRelatedVideos(excludeId: string, limit = 14): Promise<VideoCardData[]> {
  const rows = await db
    .select(videoSelection)
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(
      and(
        eq(videos.visibility, "public"),
        eq(videos.status, "published"),
        eq(videos.isShort, false),
        ne(videos.id, excludeId)
      )
    )
    .orderBy(sql`random()`)
    .limit(limit);
  return rows.map(serializeVideo);
}

const videoSelection = {
  id: videos.id,
  title: videos.title,
  description: videos.description,
  thumbnailUrl: videos.thumbnailUrl,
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
};

export async function getFeedVideos(limit = 24): Promise<VideoCardData[]> {
  const rows = await db
    .select(videoSelection)
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(and(eq(videos.visibility, "public"), eq(videos.status, "published"), eq(videos.isShort, false)))
    .orderBy(sql`random()`)
    .limit(limit);
  return rows.map(serializeVideo);
}

export async function getTrendingVideos(limit = 12): Promise<VideoCardData[]> {
  const rows = await db
    .select(videoSelection)
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(and(eq(videos.visibility, "public"), eq(videos.status, "published")))
    .orderBy(desc(videos.views))
    .limit(limit);
  return rows.map(serializeVideo);
}

export async function getShorts(limit = 20): Promise<VideoCardData[]> {
  const rows = await db
    .select(videoSelection)
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(and(eq(videos.visibility, "public"), eq(videos.status, "published"), eq(videos.isShort, true)))
    .orderBy(sql`random()`)
    .limit(limit);
  return rows.map(serializeVideo);
}

export async function getRecentVideos(limit = 12): Promise<VideoCardData[]> {
  const rows = await db
    .select(videoSelection)
    .from(videos)
    .innerJoin(channels, eq(channels.id, videos.channelId))
    .where(and(eq(videos.visibility, "public"), eq(videos.status, "published"), eq(videos.isShort, false)))
    .orderBy(desc(videos.createdAt))
    .limit(limit);
  return rows.map(serializeVideo);
}

export async function getCategories(): Promise<CategoryData[]> {
  return db.select().from(categories).orderBy(categories.name);
}

export async function getLiveStreams(limit = 8): Promise<LiveStreamData[]> {
  const rows = await db
    .select({
      id: liveStreams.id,
      title: liveStreams.title,
      description: liveStreams.description,
      thumbnailUrl: liveStreams.thumbnailUrl,
      status: liveStreams.status,
      scheduledAt: liveStreams.scheduledAt,
      startedAt: liveStreams.startedAt,
      viewerCount: liveStreams.viewerCount,
      channelHandle: channels.handle,
      channelName: channels.name,
      channelAvatar: channels.avatarUrl,
    })
    .from(liveStreams)
    .innerJoin(channels, eq(channels.id, liveStreams.channelId))
    .orderBy(desc(liveStreams.viewerCount))
    .limit(limit);
  return rows.map((r) => ({
    ...r,
    scheduledAt: r.scheduledAt ? r.scheduledAt.toISOString() : null,
    startedAt: r.startedAt ? r.startedAt.toISOString() : null,
  }));
}

interface RawVideoRow {
  id: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  duration: number;
  views: number;
  likes: number;
  isShort: boolean;
  isLive: boolean;
  createdAt: Date;
  channelId: string;
  channelHandle: string;
  channelName: string;
  channelAvatar: string | null;
}

function serializeVideo(row: RawVideoRow): VideoCardData {
  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
  };
}
