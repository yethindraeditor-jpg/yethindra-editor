"use client";

import { Film } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { RevealOnScroll } from "./RevealOnScroll";
import { VideoPlayerStage } from "./VideoPlayerStage";

interface ShowreelSectionProps {
  config?: SiteConfig;
}

export function ShowreelSection({ config }: ShowreelSectionProps) {
  const { showreel } = config ?? defaultSiteConfig;
  const hasShowreel = hasPlayableVideoSource(
    showreel.googleDriveUrl,
    showreel.videoUrl
  );

  return (
    <section
      id="showreel"
      className="relative border-t border-white/[0.08] bg-[#080808] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
                <span className="h-px w-6 bg-[#477BFF]" />
                {showreel.eyebrow}
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {showreel.headline}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90}>
              <p className="mt-3 max-w-2xl text-base text-[#A1A1AA]">
                {showreel.description}
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120}>
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA] md:self-auto">
              <Film className="h-3.5 w-3.5 text-[#477BFF]" />
              <span className="text-white">{showreel.formatBadge}</span>
              {(!hasShowreel ||
                (showreel.duration &&
                  showreel.duration.toLowerCase() !== "google drive")) && (
                <>
                  <span className="text-white/20">|</span>
                  <span>{hasShowreel ? showreel.duration : "Source Missing"}</span>
                </>
              )}
            </div>
          </RevealOnScroll>
        </div>

        <RevealOnScroll delayMs={140}>
          <div className="overflow-hidden rounded-xl border border-white/12 bg-[#121216] transition-colors duration-300 hover:border-[#477BFF]/45">
            {/* Minimal cinema slate bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#477BFF]">
                  MASTER REEL
                </span>
                <span className="text-white/20">/</span>
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold tracking-wide text-white sm:text-sm">
                  {showreel.videoTitle}
                </span>
              </div>

              {!hasShowreel && (
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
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
