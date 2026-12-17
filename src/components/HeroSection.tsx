"use client";

import Image from "next/image";
import { ArrowDown, ArrowDownRight, Film, Play } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { useStudioAudio } from "./AudioSystem";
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
  const { playSfx } = useStudioAudio();
  const hasShowreelVideo = hasPlayableVideoSource(
    showreel.googleDriveUrl,
    showreel.videoUrl
  );

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#250D16] pt-28 pb-10"
    >
      {/* Subtle burgundy studio backdrop with restrained GPU parallax */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <ParallaxLayer speed={0.1} maxOffset={40} className="absolute -inset-12">
          <Image
            src={hero.backgroundImage}
            alt="Cinematic editing studio backdrop"
            fill
            priority
            className="object-cover object-center opacity-15"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-[#250D16]/88" />
        <div className="film-grain absolute inset-0 opacity-45" />
      </div>

      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div
              style={{ animationDelay: "0ms" }}
              className="animate-hero-enter mb-6 flex flex-wrap items-center gap-3 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C9B9B0]"
            >
              <span className="h-px w-8 bg-[#B7838F]" />
              <span className="text-[#F4EEE7]">{hero.brandLabel}</span>
              <span className="text-white/25">/</span>
              <span>{location}</span>
            </div>

            <h1
              style={{ animationDelay: "90ms" }}
              className="animate-hero-enter font-[family-name:var(--font-montserrat)] text-4xl font-extrabold uppercase leading-[1.03] tracking-[-0.02em] text-[#F4EEE7] sm:text-5xl xl:text-[4rem]"
            >
              {hero.headline}
            </h1>

            <p
              style={{ animationDelay: "160ms" }}
              className="animate-hero-enter mt-5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A6B0] sm:text-sm"
            >
              {hero.subtitle}
            </p>

            <p
              style={{ animationDelay: "220ms" }}
              className="animate-hero-enter mt-4 max-w-xl font-[family-name:var(--font-dm-sans)] text-base leading-relaxed text-[#C9B9B0] sm:text-lg"
            >
              {hero.supportingText}
            </p>

            <div
              style={{ animationDelay: "280ms" }}
              className="animate-hero-enter mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href={hero.primaryCta.href}
                onClick={() => playSfx("click")}
                data-magnetic
                className="group inline-flex items-center gap-3 rounded-lg bg-[#B7838F] px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#250D16] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#D6A6B0] active:translate-y-0"
              >
                <Play className="h-3.5 w-3.5 fill-current transition-transform duration-300 group-hover:scale-110" />
                {hero.primaryCta.label}
              </a>

              <a
                href={hero.secondaryCta.href}
                onClick={() => playSfx("click")}
                data-magnetic
                className="group inline-flex items-center gap-2.5 rounded-lg border border-white/15 bg-[#32131E] px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#F4EEE7] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#D6A6B0] hover:bg-[#461827] active:translate-y-0"
              >
                {hero.secondaryCta.label}
                <ArrowDownRight className="h-4 w-4 text-[#B7838F] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#D6A6B0]" />
              </a>
            </div>

            <div
              style={{ animationDelay: "340ms" }}
              className="animate-hero-enter mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.12em] text-[#C9B9B0]"
            >
              <span className="uppercase text-[#F4EEE7]">{workPreference}</span>
              <span className="text-white/25">•</span>
              <span className="uppercase text-[#D6A6B0]">
                {siteConfig.experienceBadge}
              </span>
              <span className="text-white/25">•</span>
              <span className="uppercase">{location}</span>
            </div>
          </div>

          {/* Right Editorial Portrait + Original Showreel Card */}
          <div
            style={{ animationDelay: "160ms" }}
            className="animate-hero-enter lg:col-span-5"
          >
            <div className="mx-auto max-w-sm sm:max-w-md lg:max-w-none">
              <div className="group overflow-hidden rounded-xl border border-[#B7838F]/25 bg-[#32131E] shadow-[0_24px_70px_rgba(12,3,7,0.65)] transition-colors duration-300 hover:border-[#D6A6B0]/60">
                {/* 1:1 Portrait matching natural 1024x1024 aspect ratio */}
                <div className="relative aspect-square w-full overflow-hidden bg-[#250D16]">
                  <Image
                    src={hero.profileImage || "/images/profile.webp"}
                    alt={`${siteConfig.ownerName} — ${siteConfig.brandName}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 448px, 42vw"
                    className="animate-image-reveal object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#250D16]/75 via-transparent to-transparent" />
                </div>

                {/* Clean editorial footer bar */}
                <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                  <div>
                    <p className="font-[family-name:var(--font-montserrat)] text-base font-bold text-[#F4EEE7]">
                      {siteConfig.ownerName}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-[11px] text-[#C9B9B0]">
                      {siteConfig.profession}
                    </p>
                  </div>

                  {hasShowreelVideo ? (
                    <button
                      type="button"
                      data-cursor="play"
                      onClick={() => {
                        playSfx("play");
                        onOpenShowreelPreview?.();
                      }}
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#B7838F]/40 bg-[#250D16] px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#F4EEE7] transition hover:border-[#D6A6B0] hover:bg-[#461827] hover:text-[#D6A6B0]"
                    >
                      <Film className="h-3.5 w-3.5 text-[#B7838F]" />
                      Watch Showreel
                    </button>
                  ) : (
                    <a
                      href="#showreel"
                      className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#B7838F] transition hover:text-[#F4EEE7]"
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

      {/* Subtle Scroll Indicator */}
      <div className="relative z-10 mx-auto mt-10 flex w-full max-w-7xl justify-center px-5 sm:justify-start sm:px-8">
        <a
          href="#about"
          onClick={() => playSfx("click")}
          className="inline-flex items-center gap-2.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.2em] text-[#C9B9B0] transition hover:text-[#D6A6B0]"
        >
          <ArrowDown className="animate-scroll-cue h-3.5 w-3.5 text-[#B7838F]" />
          <span>Scroll to explore</span>
        </a>
      </div>
    </section>
  );
}
