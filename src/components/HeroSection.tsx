"use client";

import Image from "next/image";
import { ArrowDown, ArrowDownRight, Film, Play } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { useStudioAudio } from "./AudioSystem";
import { ParallaxLayer } from "./ParallaxLayer";
import { Scene3DBackdrop } from "./Scene3DBackdrop";
import { Tilt3DCard } from "./Tilt3DCard";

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
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#101114] pt-28 pb-10 sm:pt-32"
    >
      {/* 3D Camera Depth Backdrop + Subtle Studio Lighting */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <ParallaxLayer speed={0.1} maxOffset={40} className="absolute -inset-12">
          <Image
            src={hero.backgroundImage}
            alt="Cinematic editing studio backdrop"
            fill
            priority
            className="object-cover object-center opacity-10 grayscale"
          />
        </ParallaxLayer>
        <Scene3DBackdrop density={52} className="opacity-85" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.06),transparent_60%)]" />
        <div className="absolute inset-0 bg-[#101114]/55" />
        <div className="film-grain absolute inset-0 opacity-45" />
      </div>

      <div className="perspective-stage relative z-10 mx-auto my-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial 3D Typography Column */}
          <div className="lg:col-span-7">
            <div
              style={{ animationDelay: "0ms" }}
              className="animate-hero-enter mb-6 flex flex-wrap items-center gap-3 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]"
            >
              <span className="h-px w-8 bg-white/50" />
              <span className="text-[#FFFFFF]">{hero.brandLabel}</span>
              <span className="text-white/25">/</span>
              <span>{location}</span>
            </div>

            <h1
              style={{ animationDelay: "90ms" }}
              className="animate-hero-enter font-[family-name:var(--font-montserrat)] text-4xl font-extrabold uppercase leading-[1.01] tracking-[-0.025em] text-[#FFFFFF] sm:text-5xl xl:text-[4.15rem]"
            >
              {hero.headline}
            </h1>

            <p
              style={{ animationDelay: "150ms" }}
              className="animate-hero-enter mt-4 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.22em] text-[#FFFFFF] sm:text-sm"
            >
              {hero.subtitle}
            </p>

            <p
              style={{ animationDelay: "210ms" }}
              className="animate-hero-enter mt-4 max-w-xl font-[family-name:var(--font-dm-sans)] text-base leading-relaxed text-[#A1A1AA] sm:text-lg"
            >
              {hero.supportingText}
            </p>

            <div
              style={{ animationDelay: "270ms" }}
              className="animate-hero-enter mt-9 flex flex-wrap items-center gap-4"
            >
              <a
                href={hero.primaryCta.href}
                onClick={() => playSfx("click")}
                data-magnetic
                className="group inline-flex items-center gap-3 rounded-full bg-[#FFFFFF] px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#101114] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#E4E4E7] active:translate-y-0"
              >
                <Play className="h-3.5 w-3.5 fill-current transition-transform duration-300 group-hover:scale-110" />
                {hero.primaryCta.label}
              </a>

              <a
                href={hero.secondaryCta.href}
                onClick={() => playSfx("click")}
                data-magnetic
                className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-[#181A20] px-7 py-4 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-white/50 hover:bg-[#22252E] active:translate-y-0"
              >
                {hero.secondaryCta.label}
                <ArrowDownRight className="h-4 w-4 text-[#A1A1AA] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-[#FFFFFF]" />
              </a>
            </div>

            <div
              style={{ animationDelay: "330ms" }}
              className="animate-hero-enter mt-12 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.12em] text-[#A1A1AA]"
            >
              <span className="uppercase text-[#FFFFFF]">{workPreference}</span>
              <span className="text-white/25">•</span>
              <span className="uppercase text-[#FFFFFF]">
                {siteConfig.experienceBadge}
              </span>
              <span className="text-white/25">•</span>
              <span className="uppercase">{location}</span>
            </div>
          </div>

          {/* Right 3D Interactive Portrait + Original Showreel Card */}
          <div
            style={{ animationDelay: "160ms" }}
            className="animate-hero-enter lg:col-span-5"
          >
            <div className="mx-auto max-w-sm sm:max-w-md lg:max-w-none">
              <Tilt3DCard maxTilt={6} className="group rounded-2xl">
                <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#181A20] shadow-[0_28px_80px_rgba(0,0,0,0.75)] transition-colors duration-300 group-hover:border-white/35">
                  {/* 1:1 Portrait matching natural 1024x1024 aspect ratio */}
                  <div className="relative aspect-square w-full overflow-hidden bg-[#101114]">
                    <Image
                      src={hero.profileImage || "/images/profile.webp"}
                      alt={`${siteConfig.ownerName} — ${siteConfig.brandName}`}
                      fill
                      priority
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 448px, 42vw"
                      className="animate-image-reveal object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114]/80 via-transparent to-transparent" />
                  </div>

                  {/* Clean editorial footer bar */}
                  <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                    <div>
                      <p className="font-[family-name:var(--font-montserrat)] text-base font-bold text-[#FFFFFF]">
                        {siteConfig.ownerName}
                      </p>
                      <p className="mt-0.5 font-[family-name:var(--font-space-grotesk)] text-[11px] text-[#A1A1AA]">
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
                        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/20 bg-[#101114] px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-white/60 hover:bg-[#FFFFFF] hover:text-[#101114]"
                      >
                        <Film className="h-3.5 w-3.5" />
                        Watch Showreel
                      </button>
                    ) : (
                      <a
                        href="#showreel"
                        className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:text-[#A1A1AA]"
                      >
                        Showreel ↓
                      </a>
                    )}
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <div className="relative z-10 mx-auto mt-10 flex w-full max-w-7xl justify-center px-5 sm:justify-start sm:px-8">
        <a
          href="#about"
          onClick={() => playSfx("whoosh")}
          className="inline-flex items-center gap-2.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.2em] text-[#A1A1AA] transition hover:text-[#FFFFFF]"
        >
          <ArrowDown className="animate-scroll-cue h-3.5 w-3.5 text-[#FFFFFF]" />
          <span>Scroll to explore</span>
        </a>
      </div>
    </section>
  );
}
