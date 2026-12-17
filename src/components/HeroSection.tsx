"use client";

import Image from "next/image";
import { ArrowDown, ArrowDownRight, Play } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { hasPlayableVideoSource } from "@/lib/video";
import { useStudioAudio } from "./AudioSystem";
import { BlurRevealText } from "./BlurRevealText";
import {
  AfterEffectsIcon,
  FilmoraIcon,
  PhotoshopIcon,
  PremiereProIcon,
} from "./BrandIcons";

interface HeroSectionProps {
  config?: SiteConfig;
  onOpenShowreelPreview?: () => void;
}

const HERO_SKILLS = [
  { id: "pr", label: "PREMIERE PRO", Icon: PremiereProIcon },
  { id: "ae", label: "AFTER EFFECTS", Icon: AfterEffectsIcon },
  { id: "ps", label: "PHOTOSHOP", Icon: PhotoshopIcon },
  { id: "fl", label: "FILMORA", Icon: FilmoraIcon },
];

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
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-16"
    >
      <div className="film-grain pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Column — Reference Framed Square Portrait + Name Identity */}
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-[380px] sm:max-w-[420px] lg:mx-0">
              {/* Crisp white/ivory 0px-radius frame mirroring the reference portrait treatment */}
              <div className="relative aspect-square w-full overflow-hidden rounded-none border-[5px] border-[#EEEEE6] bg-[#08080A] sm:border-[6px]">
                <Image
                  src={hero.profileImage || "/images/profile.webp"}
                  alt={`${siteConfig.ownerName} — ${siteConfig.brandName}`}
                  fill
                  priority
                  sizes="(max-width: 640px) 88vw, 420px"
                  className="animate-image-reveal object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.02]"
                />
              </div>

              <div className="mt-7">
                <BlurRevealText
                  as="p"
                  text="HELLO I'M"
                  wordStaggerMs={70}
                  className="font-[family-name:var(--font-editorial)] text-sm uppercase tracking-[0.2em] text-[#EEEEE6] sm:text-base"
                />

                <BlurRevealText
                  as="h1"
                  text={siteConfig.ownerName}
                  wordStaggerMs={85}
                  baseDelayMs={90}
                  className="mt-1 font-[family-name:var(--font-editorial)] text-[2.35rem] leading-[1.04] uppercase tracking-[0.02em] text-[#EEEEE6] sm:text-[3.15rem] xl:text-[3.4rem]"
                />

                <p className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#C7C5C2]">
                  {siteConfig.brandName} • {location}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column — Role, Editorial Statement, CTAs & Skills Row */}
          <div className="lg:col-span-7">
            <BlurRevealText
              as="p"
              text="FREELANCE VIDEO EDITOR , VISUAL CREATOR ."
              wordStaggerMs={45}
              baseDelayMs={110}
              className="font-[family-name:var(--font-editorial)] text-lg uppercase leading-snug tracking-[0.1em] text-[#EEEEE6] sm:text-2xl"
            />

            <p className="animate-blur-reveal mt-5 max-w-2xl font-[family-name:var(--font-dm-sans)] text-base leading-relaxed text-[#D4D2CE] sm:text-[17px]">
              {hero.supportingText}
            </p>

            <div className="animate-blur-reveal mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C7C5C2]">
              <span>{siteConfig.experienceBadge}</span>
              <span className="text-white/30">•</span>
              <span>{workPreference}</span>
            </div>

            {/* Clean Pill CTA Buttons */}
            <div className="animate-blur-reveal mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href={hero.primaryCta.href}
                onClick={() => playSfx("click")}
                data-magnetic
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#EEEEE6] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.15em] text-[#000000] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#FFFFFF]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {hero.primaryCta.label}
              </a>

              {hasShowreelVideo && onOpenShowreelPreview && (
                <button
                  type="button"
                  onClick={() => {
                    playSfx("play");
                    onOpenShowreelPreview();
                  }}
                  data-cursor="play"
                  data-magnetic
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#EEEEE6]/35 bg-[#000000]/55 px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.15em] text-[#EEEEE6] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#EEEEE6] hover:bg-[#EEEEE6] hover:text-[#000000]"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Watch Showreel
                </button>
              )}

              <a
                href={hero.secondaryCta.href}
                onClick={() => playSfx("click")}
                data-magnetic
                className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.15em] text-[#EEEEE6] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#EEEEE6]/70 hover:bg-white/[0.14]"
              >
                {hero.secondaryCta.label}
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
            </div>

            {/* Centered SKILLS Header + White Stroke Rule + Glossy Tool Icons (Reference Slide 1 signature) */}
            <div className="mt-12">
              <div className="text-center">
                <BlurRevealText
                  as="h2"
                  text="SKILLS"
                  wordStaggerMs={60}
                  baseDelayMs={200}
                  className="font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.06em] text-[#EEEEE6] sm:text-4xl"
                />
                <div className="mt-2.5 h-[3px] w-full bg-[#FFFFFF]" />
              </div>

              <div className="mt-7 grid grid-cols-2 gap-5 sm:grid-cols-4 sm:gap-6">
                {HERO_SKILLS.map(({ id, label, Icon }) => (
                  <a
                    key={id}
                    href="#tools"
                    onClick={() => playSfx("whoosh")}
                    className="group flex flex-col items-center text-center focus:outline-none"
                  >
                    <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
                      <Icon className="h-16 w-16 drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)] sm:h-20 sm:w-20" />
                    </div>
                    <span className="mt-3 font-[family-name:var(--font-editorial)] text-xs tracking-[0.08em] text-[#EEEEE6] transition-colors group-hover:text-[#FFFFFF] sm:text-[13px]">
                      {label}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Scroll Indicator */}
      <div className="relative z-10 mx-auto mt-10 flex w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#C7C5C2]">
          {siteConfig.hero.subtitle}
        </span>
        <a
          href="#projects"
          className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#EEEEE6] transition hover:opacity-75"
        >
          <span>Scroll</span>
          <ArrowDown className="animate-scroll-cue h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
