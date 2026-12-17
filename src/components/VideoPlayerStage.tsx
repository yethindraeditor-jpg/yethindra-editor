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
  Volume2,
  VolumeX,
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
  theaterMode?: boolean;
  onBackdropClick?: () => void;
}

interface WebkitFullscreenVideo extends HTMLVideoElement {
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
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
  theaterMode = false,
  onBackdropClick,
}: VideoPlayerStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<WebkitFullscreenVideo>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [mp4Paused, setMp4Paused] = useState(!autoPlay);
  const [isLoading, setIsLoading] = useState(autoPlay);
  const [mp4Error, setMp4Error] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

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

  // Sync MP4 volume & mute state
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = isMuted ? 0 : volume;
      videoRef.current.muted = isMuted;
    }
  }, [volume, isMuted, isPlaying]);

  const sendYouTubeCommand = (func: string, args: unknown[] = []) => {
    if (parsed.kind !== "youtube" || !iframeRef.current?.contentWindow) return;
    try {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*"
      );
    } catch {
      // Ignore cross-origin postMessage restriction
    }
  };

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

  const handleMuteToggle = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (parsed.kind === "mp4" && videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
    if (parsed.kind === "youtube") {
      sendYouTubeCommand(nextMuted ? "mute" : "unMute");
    }
  };

  const handleVolumeChange = (nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolume(clamped);
    const shouldMute = clamped === 0;
    setIsMuted(shouldMute);

    if (parsed.kind === "mp4" && videoRef.current) {
      videoRef.current.volume = clamped;
      videoRef.current.muted = shouldMute;
    }
    if (parsed.kind === "youtube") {
      sendYouTubeCommand("setVolume", [Math.round(clamped * 100)]);
      sendYouTubeCommand(shouldMute ? "mute" : "unMute");
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    const vid = videoRef.current;

    // On iOS/mobile Safari where element.requestFullscreen may be absent on div, use native video fullscreen
    if (
      parsed.kind === "mp4" &&
      vid &&
      typeof vid.webkitEnterFullscreen === "function" &&
      !document.fullscreenEnabled
    ) {
      try {
        vid.webkitEnterFullscreen();
      } catch {
        // Ignore
      }
      return;
    }

    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        if (typeof el.requestFullscreen === "function") {
          await el.requestFullscreen();
        } else if (vid && typeof vid.webkitEnterFullscreen === "function") {
          vid.webkitEnterFullscreen();
        }
      } else {
        await document.exitFullscreen();
      }
    } catch {
      if (vid && typeof vid.webkitEnterFullscreen === "function") {
        try {
          vid.webkitEnterFullscreen();
        } catch {
          // Ignore
        }
      }
    }
  };

  const activePlayback =
    parsed.kind === "mp4" ? isPlaying && !mp4Paused : isPlaying;

  // Strict original aspect ratio preserved inside centered stage (9:16 portrait or 16:9 widescreen)
  const stageBoxClass = isFullscreen
    ? isVertical
      ? "aspect-[9/16] h-[min(calc(100svh-84px),calc(92vw*16/9))] max-w-[92vw]"
      : "aspect-video w-[min(96vw,calc((100svh-84px)*16/9))]"
    : theaterMode
      ? isVertical
        ? "aspect-[9/16] w-[min(88vw,calc(70svh*9/16))]"
        : "aspect-video w-[min(94vw,1160px,calc(70svh*16/9))]"
      : isVertical
        ? "aspect-[9/16] w-full max-h-[70vh] max-w-[360px]"
        : "aspect-video w-full";

  // Append enablejsapi=1 for YouTube embeds so Play/Volume/Mute API commands work when supported
  const embedSrc =
    parsed.kind === "youtube"
      ? `${parsed.embedUrl}${parsed.embedUrl.includes("?") ? "&" : "?"}enablejsapi=1`
      : parsed.kind === "gdrive" || parsed.kind === "vimeo"
        ? parsed.embedUrl
        : "";

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-[#08090B] ${
        isFullscreen
          ? "h-screen w-screen justify-between"
          : theaterMode
            ? "h-full w-full justify-between"
            : ""
      }`}
    >
      {/* Dark Theater Centered Video Canvas */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget && !isFullscreen) {
            onBackdropClick?.();
          }
        }}
        className={`flex w-full items-center justify-center bg-[#08090B] ${
          isFullscreen || theaterMode ? "flex-1 px-3 py-3 sm:px-6 sm:py-4" : ""
        }`}
      >
        <div
          className={`relative mx-auto overflow-hidden rounded-xl border border-white/10 bg-[#050507] shadow-[0_24px_80px_rgba(0,0,0,0.85)] ${stageBoxClass}`}
        >
          {parsed.kind === "empty" ? (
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
                      className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-5 py-2.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#101114] transition hover:bg-[#E4E4E7]"
                    >
                      Open Source Link
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ) : !isPlaying ? (
            <>
              <Image
                src={thumbnailUrl}
                alt={title}
                fill
                className="object-contain"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/90 via-[#101114]/25 to-transparent" />

              <button
                type="button"
                data-cursor="play"
                onClick={togglePlayPause}
                aria-label={`Play ${title}`}
                className="group absolute inset-0 flex flex-col items-center justify-center gap-4 focus:outline-none"
              >
                <span className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#FFFFFF]/75 bg-[#101114]/85 text-[#FFFFFF] backdrop-blur-md transition-colors duration-200 group-hover:bg-[#FFFFFF] group-hover:text-[#101114] sm:h-24 sm:w-24">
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
                onVolumeChange={(e) => {
                  const vid = e.currentTarget;
                  setIsMuted(vid.muted || vid.volume === 0);
                  if (vid.volume > 0) setVolume(vid.volume);
                }}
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
                ref={iframeRef}
                src={embedSrc}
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
      </div>

      {/* Responsive Player Control Bar (Play/Pause, Mute, Volume, Native/Stage Fullscreen) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#181A20] ${
          compactControls ? "px-4 py-3" : "px-4 py-3.5 sm:px-6"
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {isPlayable ? (
            parsed.kind === "mp4" ? (
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={activePlayback ? "Pause video" : "Play video"}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/20 bg-[#101114] px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#101114]"
              >
                {activePlayback ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" /> Play
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? "Reset video player" : "Play video"}
                className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/20 bg-[#101114] px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#101114]"
              >
                {isPlaying ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" /> Play / Reload
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" /> Play Video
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

          {/* Mute / Unmute & Volume Slider */}
          {isPlayable && (
            <div className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/15 bg-[#101114] px-3 py-1">
              <button
                type="button"
                onClick={handleMuteToggle}
                aria-label={isMuted ? "Unmute video" : "Mute video"}
                className="inline-flex items-center gap-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] text-[#FFFFFF] transition hover:text-[#A1A1AA]"
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5 text-[#A1A1AA]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-[#FFFFFF]" />
                )}
                <span className="hidden sm:inline">
                  {isMuted ? "Unmute" : "Mute"}
                </span>
              </button>

              <input
                type="range"
                aria-label="Video volume"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(volume * 100)}
                onChange={(e) =>
                  handleVolumeChange(Number(e.target.value) / 100)
                }
                className="h-1.5 w-16 cursor-pointer accent-[#FFFFFF] sm:w-20"
              />
            </div>
          )}

          {parsed.kind === "gdrive" && (
            <a
              href={parsed.fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:bg-[#FFFFFF] hover:text-[#101114]"
            >
              <span className="hidden sm:inline">Open in Google Drive</span>
              <span className="sm:hidden">Drive</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}

          {parsed.kind === "youtube" && (
            <a
              href={parsed.fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-[#101114] px-3.5 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
            >
              YouTube
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        {isPlayable && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit full-screen" : "Enter full-screen"}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/20 bg-[#101114] px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#101114]"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Fullscreen</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
