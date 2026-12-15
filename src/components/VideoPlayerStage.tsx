"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  VideoOff,
} from "lucide-react";
import { resolveVideoSource } from "@/lib/video";

interface VideoPlayerStageProps {
  title: string;
  thumbnailUrl: string;
  googleDriveUrl?: string;
  videoUrl?: string;
  aspectRatio?: "16:9" | "9:16";
  autoPlay?: boolean;
  missingTitle?: string;
  missingMessage?: string;
  compactControls?: boolean;
}

export function VideoPlayerStage(props: VideoPlayerStageProps) {
  const stageKey = `${props.googleDriveUrl ?? ""}|${props.videoUrl ?? ""}|${props.autoPlay ? "1" : "0"}`;
  return <VideoPlayerStageInner key={stageKey} {...props} />;
}

function VideoPlayerStageInner({
  title,
  thumbnailUrl,
  googleDriveUrl,
  videoUrl,
  aspectRatio = "16:9",
  autoPlay = false,
  missingTitle = "Video Source Missing",
  missingMessage = "No public Google Drive link, YouTube link, or MP4 source is configured for this video yet.",
  compactControls = false,
}: VideoPlayerStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [mp4Paused, setMp4Paused] = useState(!autoPlay);
  const [isLoading, setIsLoading] = useState(autoPlay);
  const [mp4Error, setMp4Error] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const parsed = resolveVideoSource(googleDriveUrl, videoUrl);
  const isVertical = aspectRatio === "9:16";
  const isPlayable =
    parsed.kind === "gdrive" ||
    parsed.kind === "youtube" ||
    parsed.kind === "vimeo" ||
    (parsed.kind === "mp4" && !mp4Error);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const togglePlayPause = () => {
    if (!isPlayable) return;

    if (parsed.kind === "mp4" && isPlaying && videoRef.current) {
      if (videoRef.current.paused) {
        void videoRef.current.play().catch(() => setMp4Error(true));
      } else {
        videoRef.current.pause();
      }
      return;
    }

    if (!isPlaying) {
      setIsLoading(true);
      setIsPlaying(true);
      setMp4Paused(false);
    } else {
      setIsPlaying(false);
      setIsLoading(false);
      setMp4Paused(true);
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API unsupported or blocked in current browser context
    }
  };

  const activePlayback =
    parsed.kind === "mp4" ? isPlaying && !mp4Paused : isPlaying;

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-[#08080c] ${
        isFullscreen ? "h-screen w-screen justify-between" : ""
      }`}
    >
      <div
        className={`relative mx-auto w-full overflow-hidden bg-black ${
          isFullscreen
            ? "flex-1"
            : isVertical
              ? "aspect-[9/16] max-h-[70vh] max-w-[360px]"
              : "aspect-video"
        }`}
      >
        {parsed.kind === "empty" ? (
          /* Clear message when video source is unavailable or private — NO fake play button */
          <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#08080c] p-6 text-center">
            <Image
              src={thumbnailUrl}
              alt={title}
              fill
              className="object-cover opacity-20"
            />
            <div className="film-grain absolute inset-0" />
            <div className="relative z-10 max-w-md rounded-2xl border border-white/15 bg-[#0c0c12]/92 p-6 backdrop-blur-xl">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-zinc-300">
                <VideoOff className="h-5 w-5" />
              </div>
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.18em] text-[#f2cf84]">
                {missingTitle}
              </p>
              <h4 className="mt-2 font-[family-name:var(--font-syne)] text-base font-bold text-white sm:text-lg">
                {title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {missingMessage}
              </p>
            </div>
          </div>
        ) : parsed.kind === "error" || mp4Error ? (
          <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
            <Image
              src={thumbnailUrl}
              alt={title}
              fill
              className="object-cover opacity-20"
            />
            <div className="relative z-10 max-w-md rounded-2xl border border-amber-500/40 bg-[#0c0c12]/95 p-6 backdrop-blur-xl">
              <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-amber-400" />
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.18em] text-amber-300">
                Playback Unavailable
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                {mp4Error
                  ? "This video file could not be played directly in the browser. You can open the source link directly instead."
                  : parsed.kind === "error"
                    ? parsed.reason
                    : "Unable to load video playback."}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {(parsed.kind === "error"
                  ? parsed.fallbackUrl
                  : parsed.kind === "mp4"
                    ? parsed.fallbackUrl
                    : undefined) && (
                  <a
                    href={
                      parsed.kind === "error"
                        ? parsed.fallbackUrl
                        : parsed.kind === "mp4"
                          ? parsed.fallbackUrl
                          : "#"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#d4a853] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#060608] transition hover:bg-[#f2cf84]"
                  >
                    Open Source Link
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : !isPlaying ? (
          /* Real Play button ONLY shown when a valid video source is present */
          <>
            <Image
              src={thumbnailUrl}
              alt={title}
              fill
              className="object-cover transition-transform duration-700 hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/90 via-[#060608]/25 to-transparent" />

            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={`Play ${title}`}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-4 focus:outline-none"
            >
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#d4a853]/70 bg-[#070709]/75 text-[#f2cf84] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-[#d4a853] group-hover:text-[#070709] sm:h-24 sm:w-24">
                <span className="absolute inset-0 animate-ping rounded-full border border-[#d4a853]/40 opacity-30" />
                <Play className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" />
              </span>
              <span className="rounded-full border border-white/15 bg-black/70 px-4 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.2em] text-zinc-200 backdrop-blur-md">
                Play Video
              </span>
            </button>
          </>
        ) : parsed.kind === "mp4" ? (
          <>
            <video
              ref={videoRef}
              src={parsed.src}
              controls
              autoPlay
              playsInline
              preload="metadata"
              poster={thumbnailUrl}
              onLoadStart={() => setIsLoading(true)}
              onWaiting={() => setIsLoading(true)}
              onCanPlay={() => setIsLoading(false)}
              onPlay={() => {
                setMp4Paused(false);
                setIsLoading(false);
              }}
              onPause={() => setMp4Paused(true)}
              onEnded={() => setMp4Paused(true)}
              onError={() => {
                setIsLoading(false);
                setMp4Error(true);
              }}
              className="h-full w-full object-contain"
            />
            {isLoading && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-xs">
                <Loader2 className="h-8 w-8 animate-spin text-[#f2cf84]" />
              </div>
            )}
          </>
        ) : (
          <>
            <iframe
              src={parsed.embedUrl}
              title={title}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setIsLoading(false)}
              className="h-full w-full border-0"
            />
            {isLoading && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 backdrop-blur-xs">
                <Loader2 className="h-8 w-8 animate-spin text-[#f2cf84]" />
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-zinc-300">
                  Loading Video Player...
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Player Control & Google Drive Fallback Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#101016] ${
          compactControls ? "px-4 py-2.5" : "px-4 py-3 sm:px-6"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {isPlayable ? (
            parsed.kind === "mp4" ? (
              <button
                type="button"
                onClick={togglePlayPause}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-white transition hover:border-[#d4a853]/60 hover:text-[#f2cf84]"
              >
                {activePlayback ? (
                  <>
                    <Pause className="h-3 w-3 fill-current" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" /> Play
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={togglePlayPause}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-white transition hover:border-[#d4a853]/60 hover:text-[#f2cf84]"
              >
                {isPlaying ? (
                  <>
                    <RotateCcw className="h-3 w-3" /> Reset Player
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3 fill-current" /> Play Video
                  </>
                )}
              </button>
            )
          ) : (
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] text-zinc-400">
              {parsed.kind === "empty"
                ? missingTitle
                : "Playback Unavailable"}
            </span>
          )}

          {parsed.kind === "gdrive" && isPlaying && (
            <span className="hidden font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.1em] text-zinc-400 sm:inline">
              Use ▶ inside player
            </span>
          )}

          {parsed.kind === "gdrive" && (
            <a
              href={parsed.fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a853]/40 bg-[#d4a853]/10 px-3.5 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] text-[#f2cf84] transition hover:bg-[#d4a853] hover:text-[#070709]"
            >
              Open in Google Drive
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {parsed.kind === "youtube" && (
            <a
              href={parsed.fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition hover:border-[#d4a853] hover:text-white"
            >
              Watch on YouTube
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {isPlayable && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] text-zinc-300 transition hover:border-[#d4a853]/60 hover:text-white"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
