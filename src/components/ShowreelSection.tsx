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
      className="relative border-t border-white/[0.08] bg-[#250D16] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#B7838F]">
                <span className="h-px w-6 bg-[#B7838F]" />
                {showreel.eyebrow}
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-bold uppercase tracking-tight text-[#F4EEE7] sm:text-5xl">
                {showreel.headline}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90}>
              <p className="mt-3 max-w-2xl text-base text-[#C9B9B0]">
                {showreel.description}
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120}>
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#C9B9B0] md:self-auto">
              <Film className="h-3.5 w-3.5 text-[#B7838F]" />
              <span className="text-[#F4EEE7]">{showreel.formatBadge}</span>
              {(!hasShowreel ||
                (showreel.duration &&
                  showreel.duration.toLowerCase() !== "google drive")) && (
                <>
                  <span className="text-white/25">|</span>
                  <span>{hasShowreel ? showreel.duration : "Source Missing"}</span>
                </>
              )}
            </div>
          </RevealOnScroll>
        </div>

        <RevealOnScroll delayMs={140}>
          <div
            data-cursor="play"
            className="overflow-hidden rounded-xl border border-[#B7838F]/25 bg-[#32131E] transition-colors duration-300 hover:border-[#D6A6B0]/65"
          >
            {/* Minimal cinema slate bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#D6A6B0]">
                  MASTER REEL
                </span>
                <span className="text-white/25">/</span>
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-wide text-[#F4EEE7] sm:text-sm">
                  {showreel.videoTitle}
                </span>
              </div>

              {!hasShowreel && (
                <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C9B9B0]">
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
