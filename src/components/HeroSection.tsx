"use client";

import Image from "next/image";
import { ArrowDownRight, Film, Play } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { ParallaxLayer } from "./ParallaxLayer";

interface HeroSectionProps {
  config?: SiteConfig;
  onOpenShowreelPreview?: () => void;
}

export function HeroSection({
  config,
  onOpenShowreelPreview,
}: HeroSectionProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const { hero, showreel, location, workPreference } = siteConfig;
  const hasShowreelVideo = hasPlayableVideoSource(
    showreel.googleDriveUrl,
    showreel.videoUrl
  );

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#080808] pt-28 pb-20"
    >
      {/* Subtle studio backdrop with restrained GPU parallax */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <ParallaxLayer speed={0.12} maxOffset={44} className="absolute -inset-12">
          <Image
            src={hero.backgroundImage}
            alt="Cinematic editing studio backdrop"
            fill
            priority
            className="object-cover object-center opacity-15"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-[#080808]/85" />
        <div className="film-grain absolute inset-0 opacity-40" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div
              style={{ animationDelay: "0ms" }}
              className="animate-hero-enter mb-6 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]"
            >
              <span className="h-px w-8 bg-[#477BFF]" />
              <span className="text-white">{hero.brandLabel}</span>
              <span className="text-white/25">/</span>
              <span>{location}</span>
            </div>

            <h1
              style={{ animationDelay: "90ms" }}
              className="animate-hero-enter font-[family-name:var(--font-space-grotesk)] text-4xl font-bold uppercase leading-[1.01] tracking-[-0.025em] text-white sm:text-6xl xl:text-[4.4rem]"
            >
              {hero.headline}
            </h1>

            <p
              style={{ animationDelay: "160ms" }}
              className="animate-hero-enter mt-5 text-sm font-semibold uppercase tracking-[0.16em] text-[#477BFF] sm:text-base"
            >
              {hero.subtitle}
            </p>

            <p
              style={{ animationDelay: "220ms" }}
              className="animate-hero-enter mt-4 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg"
            >
              {hero.supportingText}
            </p>

            <div
              style={{ animationDelay: "280ms" }}
              className="animate-hero-enter mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href={hero.primaryCta.href}
                className="group inline-flex items-center gap-3 rounded-lg bg-[#477BFF] px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#5A89FF] active:translate-y-0"
              >
                <Play className="h-3.5 w-3.5 fill-current transition-transform duration-300 group-hover:scale-110" />
                {hero.primaryCta.label}
              </a>

              <a
                href={hero.secondaryCta.href}
                className="group inline-flex items-center gap-2.5 rounded-lg border border-white/15 bg-[#121216] px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#477BFF]/70 active:translate-y-0"
              >
                {hero.secondaryCta.label}
                <ArrowDownRight className="h-4 w-4 text-[#477BFF] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </div>

            <div
              style={{ animationDelay: "340ms" }}
              className="animate-hero-enter mt-14 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs font-medium tracking-[0.12em] text-[#A1A1AA]"
            >
              <span className="uppercase text-white">{workPreference}</span>
              <span className="text-white/20">•</span>
              <span className="uppercase">{location}</span>
              <span className="hidden text-white/20 sm:inline">•</span>
              <span className="hidden uppercase sm:inline">
                Reels • Ads • Weddings • AI • Colour Grading
              </span>
            </div>
          </div>

          {/* Right Editorial Portrait Frame */}
          <div
            style={{ animationDelay: "160ms" }}
            className="animate-hero-enter lg:col-span-5"
          >
            <div className="mx-auto max-w-sm sm:max-w-md lg:max-w-none">
              <div className="group overflow-hidden rounded-xl border border-white/12 bg-[#121216] transition-colors duration-300 hover:border-[#477BFF]/50">
                {/* 1:1 Portrait matching natural 1024x1024 aspect ratio */}
                <div className="relative aspect-square w-full overflow-hidden bg-[#080808]">
                  <Image
                    src={hero.profileImage || "/images/profile.webp"}
                    alt={`${siteConfig.ownerName} — ${siteConfig.brandName}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 448px, 42vw"
                    className="animate-image-reveal object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/75 via-transparent to-transparent" />
                </div>

                {/* Clean editorial footer bar */}
                <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                  <div>
                    <p className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-white">
                      {siteConfig.ownerName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">
                      {siteConfig.profession}
                    </p>
                  </div>

                  {hasShowreelVideo ? (
                    <button
                      type="button"
                      onClick={onOpenShowreelPreview}
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-white/12 bg-[#080808] px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition hover:border-[#477BFF] hover:text-[#477BFF]"
                    >
                      <Film className="h-3.5 w-3.5 text-[#477BFF]" />
                      Watch Showreel
                    </button>
                  ) : (
                    <a
                      href="#showreel"
                      className="text-xs font-semibold uppercase tracking-[0.12em] text-[#477BFF] transition hover:text-white"
                    >
                      Showreel ↓
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
