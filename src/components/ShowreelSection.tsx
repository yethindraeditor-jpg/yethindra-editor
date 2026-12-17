"use client";

import { Film } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { BlurRevealText } from "./BlurRevealText";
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
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                {showreel.eyebrow}
              </span>
              <BlurRevealText
                as="h2"
                text={showreel.headline}
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
              />
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="blur">
              <p className="mt-3 max-w-2xl text-base text-[#D4D2CE]">
                {showreel.description}
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="blur">
            <div className="inline-flex items-center gap-3 self-start border-b-2 border-[#EEEEE6]/35 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#D4D2CE] md:self-auto">
              <Film className="h-3.5 w-3.5 text-[#EEEEE6]" />
              <span className="text-[#EEEEE6]">{showreel.formatBadge}</span>
              {(!hasShowreel ||
                (showreel.duration &&
                  showreel.duration.toLowerCase() !== "google drive")) && (
                <>
                  <span className="text-white/30">|</span>
                  <span>{hasShowreel ? showreel.duration : "Source Missing"}</span>
                </>
              )}
            </div>
          </RevealOnScroll>
        </div>

        <RevealOnScroll delayMs={140} variant="blur">
          <div
            data-cursor="play"
            className="overflow-hidden rounded-none border-[3px] border-[#EEEEE6] bg-[#08080A] shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:border-[4px]"
          >
            {/* Minimal cinema slate bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-[#0C0C0E] px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#EEEEE6]">
                  MASTER REEL
                </span>
                <span className="text-white/30">/</span>
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-wide text-[#C7C5C2] sm:text-sm">
                  {showreel.videoTitle}
                </span>
              </div>

              {!hasShowreel && (
                <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C7C5C2]">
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
