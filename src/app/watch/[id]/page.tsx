import Link from "next/link";
import { notFound } from "next/navigation";
import { getVideoDetail, getRelatedVideos } from "@/server/queries";
import { getSessionUser } from "@/lib/session";
import { VideoPlayer } from "@/components/video/video-player";
import { WatchActions } from "@/components/video/watch-actions";
import { CommentSection } from "@/components/video/comment-section";
import { ViewTracker } from "@/components/video/view-tracker";
import { parseChapters } from "@/lib/chapters";
import { formatCompactNumber, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [video, related, sessionUser] = await Promise.all([
    getVideoDetail(id),
    getRelatedVideos(id),
    getSessionUser(),
  ]);

  if (!video) return notFound();

  const chapters = parseChapters(video.description);
  const isOwner = sessionUser?.channelId === video.channelId;

  return (
    <div className="mx-auto max-w-[1800px] px-4 py-4 sm:px-6">
      <ViewTracker videoId={video.id} />
      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="min-w-0 flex-1">
          <div className="overflow-hidden rounded-2xl">
            <VideoPlayer
              src={video.videoUrl}
              poster={video.thumbnailUrl}
              title={video.title}
              chapters={chapters}
              autoPlay
            />
          </div>

          <h1 className="mt-4 text-xl font-bold leading-snug">{video.title}</h1>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Link href={`/channel/${video.channelHandle}`} className="flex items-center gap-3">
              <img
                src={video.channelAvatar || undefined}
                alt={video.channelName}
                className="h-11 w-11 rounded-full object-cover"
              />
              <div>
                <p className="text-sm font-semibold">{video.channelName}</p>
                <p className="text-xs opacity-60">{formatCompactNumber(video.channelSubs)} subscribers</p>
              </div>
            </Link>

            <WatchActions
              videoId={video.id}
              channelHandle={video.channelHandle}
              initialLikes={video.likes}
              initialDislikes={video.dislikes}
              isOwner={isOwner}
            />
          </div>

          <div className="mt-4 rounded-2xl bg-black/5 p-4 text-sm dark:bg-white/5">
            <div className="mb-2 flex flex-wrap items-center gap-2 font-semibold opacity-80">
              <span>{formatCompactNumber(video.views)} views</span>
              <span>•</span>
              <span>{timeAgo(video.createdAt)}</span>
            </div>
            <p className="whitespace-pre-line opacity-80">{video.description}</p>
            {video.tags && video.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {video.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/results?q=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-500"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <CommentSection videoId={video.id} isOwner={isOwner} />
        </div>

        <div className="w-full shrink-0 xl:w-96">
          <p className="mb-3 text-sm font-bold">Up next</p>
          <div className="flex flex-col gap-4">
            {related.map((v) => (
              <div key={v.id} className="flex gap-2">
                <Link href={`/watch/${v.id}`} className="relative aspect-video w-40 shrink-0 overflow-hidden rounded-lg bg-black/10 dark:bg-white/5">
                  {v.thumbnailUrl && <img src={v.thumbnailUrl} alt={v.title} className="h-full w-full object-cover" />}
                </Link>
                <div className="min-w-0">
                  <Link href={`/watch/${v.id}`}>
                    <p className="line-clamp-2 text-sm font-semibold leading-snug">{v.title}</p>
                  </Link>
                  <p className="mt-1 line-clamp-1 text-xs opacity-60">{v.channelName}</p>
                  <p className="line-clamp-1 text-xs opacity-60">{formatCompactNumber(v.views)} views • {timeAgo(v.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
