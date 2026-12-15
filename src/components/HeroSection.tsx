"use client";

import Image from "next/image";
import { ArrowDownRight, Film, MapPin, Play } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";

interface HeroSectionProps {
  onOpenShowreelPreview?: () => void;
}

export function HeroSection({ onOpenShowreelPreview }: HeroSectionProps) {
  const { hero, showreel, location, workPreference } = siteConfig;
  const hasShowreelVideo = hasPlayableVideoSource(
    showreel.googleDriveUrl,
    showreel.videoUrl
  );

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#060608] pt-28 pb-16"
    >
      {/* Cinematic backdrop with slow Ken Burns motion & atmospheric light */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src={hero.backgroundImage}
          alt="Cinematic editing studio backdrop"
          fill
          priority
          className="animate-ken-burns object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060608] via-[#060608]/88 to-[#060608]/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060608] via-transparent to-[#060608]/80" />

        {/* Subtle animated anamorphic amber light flare */}
        <div className="animate-anamorphic absolute -left-1/4 top-1/3 h-64 w-[140%] rounded-full bg-gradient-to-r from-transparent via-[#d4a853]/12 to-transparent blur-3xl" />

        {/* 35mm film grain */}
        <div className="film-grain absolute inset-0 opacity-55" />

        {/* Cinema viewfinder corner brackets */}
        <div className="mx-auto hidden h-full max-w-7xl px-8 sm:block">
          <div className="relative h-full w-full">
            <span className="absolute left-0 top-24 h-6 w-6 border-l border-t border-white/20" />
            <span className="absolute right-0 top-24 h-6 w-6 border-r border-t border-white/20" />
            <span className="absolute bottom-10 left-0 h-6 w-6 border-b border-l border-white/20" />
            <span className="absolute bottom-10 right-0 h-6 w-6 border-b border-r border-white/20" />
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex flex-wrap items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 backdrop-blur-md">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold tracking-[0.2em] text-[#f2cf84]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                {hero.brandLabel}
              </span>
              <span className="h-3 w-px bg-white/20" />
              <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-zinc-300">
                <MapPin className="h-3 w-3 shrink-0 text-[#d4a853]" />
                {location}
              </span>
            </div>

            <p className="mb-3 font-[family-name:var(--font-jetbrains-mono)] text-xs font-semibold uppercase tracking-[0.28em] text-zinc-400 sm:text-sm">
              {hero.brandLabel}
            </p>

            <h1 className="font-[family-name:var(--font-syne)] text-4xl font-extrabold uppercase leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl xl:text-[4.65rem]">
              {hero.headline}
            </h1>

            <p className="mt-5 font-[family-name:var(--font-jetbrains-mono)] text-sm uppercase tracking-[0.18em] text-[#f2cf84] sm:text-base">
              {hero.subtitle}
            </p>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {hero.supportingText}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={hero.primaryCta.href}
                className="group inline-flex items-center gap-3 rounded-full bg-[#d4a853] px-7 py-4 text-xs font-bold uppercase tracking-[0.18em] text-[#060608] shadow-[0_0_35px_rgba(212,168,83,0.28)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#f2cf84]"
              >
                <Play className="h-4 w-4 fill-current transition-transform duration-300 group-hover:scale-110" />
                {hero.primaryCta.label}
              </a>

              <a
                href={hero.secondaryCta.href}
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.04] px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a853]/70 hover:bg-white/[0.08] hover:text-[#f2cf84]"
              >
                {hero.secondaryCta.label}
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-zinc-400">
              <span>{workPreference}</span>
              <span className="text-zinc-600">•</span>
              <span>{location}</span>
              <span className="hidden text-zinc-600 sm:inline">•</span>
              <span className="hidden sm:inline">Reels • Ads • Weddings • AI • Grading</span>
            </div>
          </div>

          {/* Right Cinematic Portrait Frame */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-sm sm:max-w-md lg:max-w-none">
              {/* Subtle ambient amber glow behind portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_50%_45%,rgba(212,168,83,0.22),transparent_70%)] blur-2xl"
              />

              <div className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0e0e14]/95 p-3 shadow-[0_28px_90px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all duration-500 hover:border-[#d4a853]/55">
                <div className="flex items-center justify-between px-2 pb-3 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#d4a853]" />
                    <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.18em] text-zinc-300">
                      {siteConfig.ownerName}
                    </span>
                  </div>
                  <span className="rounded-full border border-[#d4a853]/35 bg-[#d4a853]/10 px-2.5 py-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] text-[#f2cf84]">
                    Visual Creator
                  </span>
                </div>

                {/* 1:1 Portrait Container matching natural 1024x1024 aspect ratio */}
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/10 bg-[#08080c] shadow-[inset_0_0_40px_rgba(0,0,0,0.65)]">
                  <Image
                    src="/images/profile.webp"
                    alt={`${siteConfig.ownerName} — ${siteConfig.brandName}`}
                    fill
                    priority
                    sizes="(max-width: 640px) 90vw, (max-width: 1024px) 448px, 42vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.02]"
                  />

                  {/* Subtle cinematic vignette blending edges into dark UI */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060608]/85 via-transparent to-black/15" />

                  {/* Viewfinder corner brackets */}
                  <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l border-t border-[#f2cf84]/55 transition-colors duration-300 group-hover:border-[#f2cf84]" />
                  <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r border-t border-[#f2cf84]/55 transition-colors duration-300 group-hover:border-[#f2cf84]" />
                  <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#f2cf84]/55 transition-colors duration-300 group-hover:border-[#f2cf84]" />
                  <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#f2cf84]/55 transition-colors duration-300 group-hover:border-[#f2cf84]" />

                  <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2">
                    <div>
                      <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.18em] text-[#f2cf84]">
                        {siteConfig.brandName}
                      </p>
                      <p className="text-xs font-medium text-zinc-200 sm:text-sm">
                        {location}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card Footer with quick Showreel trigger */}
                <div className="mt-3 flex items-center justify-between gap-2 px-2 pb-1">
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-zinc-400">
                    {showreel.formatBadge}
                  </span>
                  {hasShowreelVideo ? (
                    <button
                      type="button"
                      onClick={onOpenShowreelPreview}
                      className="inline-flex items-center gap-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-[#f2cf84] transition hover:underline"
                    >
                      <Film className="h-3.5 w-3.5" />
                      Watch Showreel
                    </button>
                  ) : (
                    <a
                      href="#showreel"
                      className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-[#f2cf84] transition hover:underline"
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
