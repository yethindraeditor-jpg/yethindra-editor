import Image from "next/image";
import { Clock, Globe2, MapPin } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

interface AboutSectionProps {
  config?: SiteConfig;
}

export function AboutSection({ config }: AboutSectionProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const {
    about,
    hero,
    ownerName,
    profession,
    experienceBadge,
    location,
    brandName,
    workPreference,
  } = siteConfig;

  return (
    <section
      id="about"
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Identity Frame (crisp square architectural border matching reference) */}
          <RevealOnScroll className="lg:col-span-5" variant="blur">
            <div className="sticky top-28 border border-white/20 bg-[#09090B]/80 p-7 backdrop-blur-md sm:p-9">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#EEEEE6]">
                  {about.eyebrow}
                </span>
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C7C5C2]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#EEEEE6]" />
                  {workPreference}
                </span>
              </div>

              <div className="mt-7 flex items-center gap-5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-none border-[3px] border-[#EEEEE6] bg-[#08080A] sm:h-24 sm:w-24">
                  <Image
                    src={hero.profileImage || "/images/profile.webp"}
                    alt={`${ownerName} — ${brandName}`}
                    fill
                    sizes="96px"
                    className="object-cover object-top"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C7C5C2]">
                    {profession}
                  </p>
                  <h3 className="font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-2xl">
                    {ownerName}
                  </h3>
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.12em] text-[#C7C5C2]">
                    {brandName}
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-3 border-t border-white/15 pt-5 text-sm text-[#C7C5C2]">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#EEEEE6]" />
                  <span className="font-medium text-[#EEEEE6]">
                    {experienceBadge}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#EEEEE6]" />
                  <span className="text-[#EEEEE6]">{location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Globe2 className="h-4 w-4 shrink-0 text-[#EEEEE6]" />
                  <span>{workPreference}</span>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Editorial Narrative */}
          <div className="lg:col-span-7">
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                CREATIVE PROFILE
              </span>
              <BlurRevealText
                as="h2"
                text={about.headline}
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
              />
            </RevealOnScroll>

            <div className="mt-7 space-y-5 font-[family-name:var(--font-dm-sans)] text-base leading-relaxed text-[#D4D2CE] sm:text-lg">
              {about.paragraphs.map((paragraph, idx) => (
                <RevealOnScroll key={idx} delayMs={60 + idx * 55} variant="blur">
                  <p
                    className={
                      idx === 0
                        ? "text-lg font-medium leading-relaxed text-[#EEEEE6] sm:text-xl"
                        : "text-[#D4D2CE]"
                    }
                  >
                    {paragraph}
                  </p>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
