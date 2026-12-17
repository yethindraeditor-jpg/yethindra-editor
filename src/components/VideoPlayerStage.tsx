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
      className={`flex flex-col bg-[#101114] ${
        isFullscreen ? "h-screen w-screen justify-between" : ""
      }`}
    >
      <div
        className={`relative mx-auto w-full overflow-hidden bg-[#101114] ${
          isFullscreen
            ? "flex-1"
            : isVertical
              ? "aspect-[9/16] max-h-[70vh] max-w-[360px]"
              : "aspect-video"
        }`}
      >
        {parsed.kind === "empty" ? (
          /* Clear message when video source is unavailable or private — NO fake play button */
          <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#101114] p-6 text-center">
            <Image
              src={thumbnailUrl}
              alt={title}
              fill
              className="object-cover opacity-20"
            />
            <div className="film-grain absolute inset-0" />
            <div className="relative z-10 max-w-md rounded-2xl border border-white/12 bg-[#181A20]/95 p-6 backdrop-blur-xl">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#101114] text-[#A1A1AA]">
                <VideoOff className="h-5 w-5" />
              </div>
              <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]">
                {missingTitle}
              </p>
              <h4 className="mt-2 font-[family-name:var(--font-montserrat)] text-base font-bold text-[#FFFFFF] sm:text-lg">
                {title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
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
            <div className="relative z-10 max-w-md rounded-2xl border border-[#FFFFFF]/40 bg-[#181A20]/95 p-6 backdrop-blur-xl">
              <AlertTriangle className="mx-auto mb-3 h-7 w-7 text-[#FFFFFF]" />
              <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF]">
                Playback Unavailable
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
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
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-5 py-2.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#101114] transition hover:bg-[#FFFFFF]"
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
              className="object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/90 via-[#101114]/25 to-transparent" />

            <button
              type="button"
              data-cursor="play"
              onClick={togglePlayPause}
              aria-label={`Play ${title}`}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-4 focus:outline-none"
            >
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#FFFFFF]/75 bg-[#101114]/85 text-[#FFFFFF] backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:bg-[#FFFFFF] group-hover:text-[#101114] sm:h-24 sm:w-24">
                <Play className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" />
              </span>
              <span className="rounded-full border border-white/15 bg-[#181A20]/90 px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF] backdrop-blur-md">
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
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#101114]/60 backdrop-blur-xs">
                <Loader2 className="h-8 w-8 animate-spin text-[#FFFFFF]" />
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
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#101114]/75 backdrop-blur-xs">
                <Loader2 className="h-8 w-8 animate-spin text-[#FFFFFF]" />
                <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF]">
                  Loading Video Player...
                </span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Player Control & Google Drive Fallback Bar */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#181A20] ${
          compactControls ? "px-4 py-2.5" : "px-4 py-3 sm:px-6"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {isPlayable ? (
            parsed.kind === "mp4" ? (
              <button
                type="button"
                onClick={togglePlayPause}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101114] px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101114] px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
            <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
              {parsed.kind === "empty"
                ? missingTitle
                : "Playback Unavailable"}
            </span>
          )}

          {parsed.kind === "gdrive" && isPlaying && (
            <span className="hidden font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.08em] text-[#A1A1AA] sm:inline">
              Use ▶ inside player
            </span>
          )}

          {parsed.kind === "gdrive" && (
            <a
              href={parsed.fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FFFFFF]/50 bg-white/10 px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:bg-[#FFFFFF] hover:text-[#101114]"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101114] px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101114] px-3 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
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
