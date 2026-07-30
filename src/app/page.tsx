import { Suspense } from "react";
import {
  getFeedVideos,
  getTrendingVideos,
  getShorts,
  getRecentVideos,
  getCategories,
  getLiveStreams,
} from "@/server/queries";
import { HeroBanner } from "@/components/home/hero-banner";
import { CategoryChips } from "@/components/video/category-chips";
import { VideoGrid } from "@/components/video/video-grid";
import { ShortsRow } from "@/components/video/shorts-row";
import { LiveRow } from "@/components/video/live-row";
import { SectionHeader } from "@/components/ui/section-header";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [feed, trending, shorts, recent, categories, liveStreams] = await Promise.all([
    getFeedVideos(16),
    getTrendingVideos(10),
    getShorts(12),
    getRecentVideos(8),
    getCategories(),
    getLiveStreams(6),
  ]);

  return (
    <div className="pb-16">
      <HeroBanner featured={trending[0] ?? null} />

      <Suspense>
        <CategoryChips categories={categories} />
      </Suspense>

      <div className="space-y-10 px-4 sm:px-6">
        {liveStreams.length > 0 && (
          <section>
            <SectionHeader title="Live Now" href="/live" />
            <LiveRow streams={liveStreams} />
          </section>
        )}

        {shorts.length > 0 && (
          <section>
            <SectionHeader title="Shorts" href="/shorts" />
            <ShortsRow shorts={shorts} />
          </section>
        )}

        <section>
          <SectionHeader title="Trending" href="/explore?category=trending" />
          <VideoGrid videos={trending} />
        </section>

        <section>
          <SectionHeader title="Recommended For You" />
          <VideoGrid videos={feed} />
        </section>

        <section>
          <SectionHeader title="Recently Uploaded" href="/explore" />
          <VideoGrid videos={recent} />
        </section>
      </div>
    </div>
  );
}
