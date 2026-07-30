"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, ImagePlus, Video as VideoIcon } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";
import type { CategoryData } from "@/types";

export default function UploadPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuthStore();
  const pushToast = useUiStore((s) => s.pushToast);

  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [thumbPreview, setThumbPreview] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private" | "unlisted" | "draft">("public");
  const [isShort, setIsShort] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progressLabel, setProgressLabel] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories ?? []));
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      pushToast("Sign in to upload videos", "error");
      router.push("/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  function handleVideoSelect(file: File) {
    setVideoFile(file);
    if (!title) setTitle(file.name.replace(/\.[^/.]+$/, ""));
  }

  async function uploadFile(file: File, kind: "video" | "image") {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", kind);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url as string;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!videoFile) {
      pushToast("Please select a video file", "error");
      return;
    }
    if (!title.trim()) {
      pushToast("Title is required", "error");
      return;
    }

    setUploading(true);
    try {
      setProgressLabel("Uploading video file...");
      const videoUrl = await uploadFile(videoFile, "video");

      let thumbnailUrl = "";
      if (thumbFile) {
        setProgressLabel("Uploading thumbnail...");
        thumbnailUrl = await uploadFile(thumbFile, "image");
      }

      setProgressLabel("Saving video details...");
      const duration = videoRef.current?.duration ? Math.round(videoRef.current.duration) : 0;

      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          tags,
          categoryId: categoryId || undefined,
          visibility,
          isShort,
          scheduledAt: scheduledAt || undefined,
          videoUrl,
          thumbnailUrl,
          duration,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to publish video");
      }

      const data = await res.json();
      pushToast("Video published successfully!", "success");
      router.push(`/watch/${data.video.id}`);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Something went wrong", "error");
    } finally {
      setUploading(false);
      setProgressLabel("");
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="mb-1 text-2xl font-bold">Upload video</h1>
      <p className="mb-6 text-sm opacity-60">Share your content with the StreamVerse community.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <label
              htmlFor="video-input"
              className="glass flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[var(--sv-border)] text-center transition hover:border-violet-400"
            >
              {videoFile ? (
                <video ref={videoRef} src={URL.createObjectURL(videoFile)} className="h-full w-full rounded-2xl object-contain" controls />
              ) : (
                <>
                  <UploadCloud className="h-10 w-10 text-violet-500" />
                  <p className="text-sm font-semibold">Click to select a video</p>
                  <p className="text-xs opacity-50">MP4, WebM up to 300MB</p>
                </>
              )}
            </label>
            <input
              id="video-input"
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleVideoSelect(e.target.files[0])}
            />

            <label
              htmlFor="thumb-input"
              className="flex items-center gap-3 rounded-2xl border border-[var(--sv-border)] p-3 text-sm hover:border-violet-400"
            >
              {thumbPreview ? (
                <img src={thumbPreview} alt="thumbnail" className="h-14 w-24 rounded-lg object-cover" />
              ) : (
                <div className="flex h-14 w-24 items-center justify-center rounded-lg bg-black/5 dark:bg-white/10">
                  <ImagePlus className="h-5 w-5 opacity-50" />
                </div>
              )}
              <span className="font-semibold">Upload custom thumbnail</span>
            </label>
            <input
              id="thumb-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setThumbFile(file);
                  setThumbPreview(URL.createObjectURL(file));
                }
              }}
            />

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={isShort} onChange={(e) => setIsShort(e.target.checked)} className="accent-violet-500" />
              <VideoIcon className="h-4 w-4" /> This is a Short (vertical video)
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-70">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                placeholder="Add a title that describes your video"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-70">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                placeholder={"Tell viewers about your video. Add chapters like 0:00 Intro, 1:30 Main topic..."}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-70">Tags (comma separated)</label>
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
                placeholder="gaming, tutorial, music"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold opacity-70">Category</label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold opacity-70">Visibility</label>
                <select
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as typeof visibility)}
                  className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-3 py-2.5 text-sm outline-none focus:border-violet-400"
                >
                  <option value="public">Public</option>
                  <option value="unlisted">Unlisted</option>
                  <option value="private">Private</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold opacity-70">Schedule / Premiere (optional)</label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full rounded-xl border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2.5 text-sm outline-none focus:border-violet-400"
              />
            </div>
          </div>
        </div>

        <button
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 py-3 text-sm font-bold text-white disabled:opacity-60 sm:w-auto sm:px-8"
        >
          {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
          {uploading ? progressLabel || "Publishing..." : "Publish video"}
        </button>
      </form>
    </div>
  );
}
