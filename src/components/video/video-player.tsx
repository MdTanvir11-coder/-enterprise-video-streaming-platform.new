"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  PictureInPicture2,
  RectangleHorizontal,
  Gauge,
  Minimize2,
  SkipForward,
  SkipBack,
  Captions,
  ListVideo,
} from "lucide-react";
import { cn, formatDuration } from "@/lib/utils";
import { useUiStore } from "@/store/ui-store";

export interface Chapter {
  time: number;
  title: string;
}

interface VideoPlayerProps {
  src: string;
  poster?: string | null;
  title?: string;
  chapters?: Chapter[];
  autoPlay?: boolean;
  onTimeUpdate?: (time: number, duration: number) => void;
  onEnded?: () => void;
}

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const QUALITIES = ["Auto", "1080p", "720p", "480p", "360p"];

export function VideoPlayer({ src, poster, title, chapters = [], autoPlay = false, onTimeUpdate, onEnded }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [quality, setQuality] = useState("Auto");
  const [showControls, setShowControls] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [miniPlayer, setMiniPlayer] = useState(false);
  const { theaterMode, setTheaterMode } = useUiStore();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (autoPlay) {
      video.play().catch(() => {});
    }
  }, [autoPlay, src]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  }, []);

  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video) return;
    setProgress(video.currentTime);
    if (video.buffered.length) {
      setBuffered(video.buffered.end(video.buffered.length - 1));
    }
    onTimeUpdate?.(video.currentTime, video.duration || 0);
  }

  function handleSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const video = videoRef.current;
    if (!video) return;
    const time = Number(e.target.value);
    video.currentTime = time;
    setProgress(time);
  }

  function skip(seconds: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(video.currentTime + seconds, 0), duration);
  }

  function handleVolumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const video = videoRef.current;
    if (!video) return;
    const v = Number(e.target.value);
    video.volume = v;
    setVolume(v);
    setMuted(v === 0);
    video.muted = v === 0;
  }

  function toggleMute() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }

  function changeSpeed(s: number) {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = s;
    setSpeed(s);
    setShowSpeedMenu(false);
  }

  async function toggleFullscreen() {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      await container.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  }

  async function togglePiP() {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // PiP not supported
    }
  }

  function resetHideTimer() {
    setShowControls(true);
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
    hideTimeout.current = setTimeout(() => {
      if (playing) setShowControls(false);
    }, 2800);
  }

  const currentChapter = [...chapters].reverse().find((c) => progress >= c.time);

  const VolumeIcon = muted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <div
      ref={containerRef}
      onMouseMove={resetHideTimer}
      onMouseLeave={() => playing && setShowControls(false)}
      className={cn(
        "group relative w-full overflow-hidden bg-black",
        theaterMode ? "aspect-[21/9] max-h-[80vh]" : "aspect-video",
        miniPlayer && "fixed bottom-4 right-4 z-50 aspect-video w-80 rounded-xl shadow-2xl"
      )}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        className="h-full w-full object-contain"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={onEnded}
      >
        {captionsOn && <track kind="captions" srcLang="en" label="English" default />}
      </video>

      {!playing && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/20 transition hover:bg-black/30"
        >
          <div className="rounded-full bg-white/90 p-5 shadow-xl">
            <Play className="h-8 w-8 fill-black text-black" />
          </div>
        </button>
      )}

      {currentChapter && showControls && (
        <div className="absolute left-4 top-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
          {currentChapter.title}
        </div>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent px-3 pb-2 pt-8 transition-opacity",
          showControls || !playing ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="relative mb-2">
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={progress}
            onChange={handleSeek}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-violet-500"
            style={{
              background: `linear-gradient(to right, #a855f7 ${(progress / (duration || 1)) * 100}%, rgba(255,255,255,0.55) ${(progress / (duration || 1)) * 100}%, rgba(255,255,255,0.2) ${(buffered / (duration || 1)) * 100}%)`,
            }}
          />
          {chapters.map((c, i) => (
            <div
              key={i}
              className="pointer-events-none absolute top-1/2 h-2.5 w-0.5 -translate-y-1/2 bg-white/70"
              style={{ left: `${(c.time / (duration || 1)) * 100}%` }}
            />
          ))}
        </div>

        <div className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <button onClick={togglePlay} className="rounded-full p-1.5 hover:bg-white/10">
              {playing ? <Pause className="h-5 w-5 fill-white" /> : <Play className="h-5 w-5 fill-white" />}
            </button>
            <button onClick={() => skip(-10)} className="rounded-full p-1.5 hover:bg-white/10" title="Back 10s">
              <SkipBack className="h-4.5 w-4.5" />
            </button>
            <button onClick={() => skip(10)} className="rounded-full p-1.5 hover:bg-white/10" title="Forward 10s">
              <SkipForward className="h-4.5 w-4.5" />
            </button>

            <div className="group/vol flex items-center gap-1.5">
              <button onClick={toggleMute} className="rounded-full p-1.5 hover:bg-white/10">
                <VolumeIcon className="h-4.5 w-4.5" />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={handleVolumeChange}
                className="h-1 w-0 cursor-pointer appearance-none rounded-full bg-white/30 accent-white transition-all group-hover/vol:w-20"
              />
            </div>

            <span className="ml-1 hidden text-xs font-medium sm:inline">
              {formatDuration(progress)} / {formatDuration(duration)}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {chapters.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowChapters((v) => !v)}
                  className="rounded-full p-1.5 hover:bg-white/10"
                  title="Chapters"
                >
                  <ListVideo className="h-4.5 w-4.5" />
                </button>
                {showChapters && (
                  <div className="absolute bottom-10 right-0 max-h-64 w-56 overflow-y-auto rounded-xl bg-neutral-900/95 py-1.5 shadow-2xl backdrop-blur">
                    {chapters.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          if (videoRef.current) videoRef.current.currentTime = c.time;
                          setShowChapters(false);
                        }}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-white/10"
                      >
                        <span className="line-clamp-1">{c.title}</span>
                        <span className="ml-2 shrink-0 opacity-60">{formatDuration(c.time)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setCaptionsOn((v) => !v)}
              className={cn("rounded-full p-1.5 hover:bg-white/10", captionsOn && "bg-white/20")}
              title="Captions"
            >
              <Captions className="h-4.5 w-4.5" />
            </button>

            <div className="relative">
              <button
                onClick={() => setShowSpeedMenu((v) => !v)}
                className="rounded-full p-1.5 hover:bg-white/10"
                title="Playback speed"
              >
                <Gauge className="h-4.5 w-4.5" />
              </button>
              {showSpeedMenu && (
                <div className="absolute bottom-10 right-0 w-28 overflow-hidden rounded-xl bg-neutral-900/95 py-1 shadow-2xl backdrop-blur">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      onClick={() => changeSpeed(s)}
                      className={cn(
                        "block w-full px-3 py-1.5 text-left text-xs hover:bg-white/10",
                        speed === s && "text-violet-400"
                      )}
                    >
                      {s === 1 ? "Normal" : `${s}x`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => setShowQualityMenu((v) => !v)}
                className="rounded-full p-1.5 hover:bg-white/10"
                title="Quality"
              >
                <Settings className="h-4.5 w-4.5" />
              </button>
              {showQualityMenu && (
                <div className="absolute bottom-10 right-0 w-28 overflow-hidden rounded-xl bg-neutral-900/95 py-1 shadow-2xl backdrop-blur">
                  {QUALITIES.map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setQuality(q);
                        setShowQualityMenu(false);
                      }}
                      className={cn(
                        "block w-full px-3 py-1.5 text-left text-xs hover:bg-white/10",
                        quality === q && "text-violet-400"
                      )}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={togglePiP}
              className="rounded-full p-1.5 hover:bg-white/10"
              title="Picture in Picture"
            >
              <PictureInPicture2 className="h-4.5 w-4.5" />
            </button>

            <button
              onClick={() => setTheaterMode(!theaterMode)}
              className={cn("hidden rounded-full p-1.5 hover:bg-white/10 sm:block", theaterMode && "bg-white/20")}
              title="Theater mode"
            >
              <RectangleHorizontal className="h-4.5 w-4.5" />
            </button>

            <button
              onClick={() => setMiniPlayer((v) => !v)}
              className={cn("rounded-full p-1.5 hover:bg-white/10", miniPlayer && "bg-white/20")}
              title="Miniplayer"
            >
              <Minimize2 className="h-4.5 w-4.5" />
            </button>

            <button onClick={toggleFullscreen} className="rounded-full p-1.5 hover:bg-white/10" title="Fullscreen">
              {isFullscreen ? <Minimize className="h-4.5 w-4.5" /> : <Maximize className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
