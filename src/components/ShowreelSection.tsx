"use client";

import { Film } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { RevealOnScroll } from "./RevealOnScroll";
import { VideoPlayerStage } from "./VideoPlayerStage";

export function ShowreelSection() {
  const { showreel } = siteConfig;
  const hasShowreel = hasPlayableVideoSource(
    showreel.googleDriveUrl,
    showreel.videoUrl
  );

  return (
    <section
      id="showreel"
      className="relative border-t border-white/10 bg-[#060608] py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4a853]/8 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <RevealOnScroll className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
              {showreel.eyebrow}
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {showreel.headline}
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              {showreel.description}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 self-start rounded-full border border-white/10 bg-[#111116] px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-300 md:self-auto">
            <Film className="h-3.5 w-3.5 text-[#d4a853]" />
            <span>{showreel.formatBadge}</span>
            <span className="text-zinc-600">|</span>
            <span>{hasShowreel ? showreel.duration : "Source Missing"}</span>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delayMs={100}>
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0d0d12] shadow-[0_25px_90px_rgba(0,0,0,0.75)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#111116] px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                <span className="ml-3 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.15em] text-zinc-300">
                  {showreel.videoTitle}
                </span>
              </div>

              {!hasShowreel && (
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-amber-200">
                  Video Source Missing
                </span>
              )}
            </div>

            <VideoPlayerStage
              title={showreel.videoTitle}
              thumbnailUrl={showreel.thumbnailUrl}
              googleDriveUrl={showreel.googleDriveUrl}
              videoUrl={showreel.videoUrl}
              aspectRatio="16:9"
              autoPlay
              missingTitle="Showreel Video Source Missing"
              missingMessage="Add your public Google Drive share link, YouTube link, or MP4 path inside siteConfig.showreel in src/data/portfolio.ts."
            />
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
