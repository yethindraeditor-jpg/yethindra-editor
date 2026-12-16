import Image from "next/image";
import { Globe2, MapPin } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

interface AboutSectionProps {
  config?: SiteConfig;
}

export function AboutSection({ config }: AboutSectionProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const { about, hero, ownerName, profession, location, brandName, workPreference } =
    siteConfig;

  return (
    <section
      id="about"
      className="relative border-t border-white/[0.08] bg-[#121216] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Identity Column */}
          <RevealOnScroll className="lg:col-span-5">
            <div className="sticky top-28 rounded-xl border border-white/10 bg-[#080808] p-7 sm:p-9">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
                  {about.eyebrow}
                </span>
                <span className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#477BFF]" />
                  Available
                </span>
              </div>

              <div className="mt-7 flex items-center gap-5">
                <div className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#121216] sm:h-24 sm:w-24">
                  <Image
                    src={hero.profileImage || "/images/profile.webp"}
                    alt={`${ownerName} — ${brandName}`}
                    fill
                    sizes="96px"
                    className="animate-image-reveal object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
                    {profession}
                  </p>
                  <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {ownerName}
                  </h3>
                  <p className="text-xs font-semibold tracking-[0.12em] text-[#477BFF]">
                    {brandName}
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-3 border-t border-white/10 pt-5 text-sm text-[#A1A1AA]">
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#477BFF]" />
                  <span className="text-white">{location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Globe2 className="h-4 w-4 shrink-0 text-[#477BFF]" />
                  <span>{workPreference}</span>
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white">
                  Creative Journey
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                  Started learning video editing after 10th class and growing
                  through hands-on freelance editing, visual storytelling, and
                  creative experimentation.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Editorial Narrative */}
          <div className="lg:col-span-7">
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
                <span className="h-px w-6 bg-[#477BFF]" />
                PERSONAL STORY
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-5xl">
                {about.headline}
              </h2>
            </RevealOnScroll>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              {about.paragraphs.map((paragraph, idx) => (
                <RevealOnScroll key={idx} delayMs={60 + idx * 55}>
                  <p
                    className={
                      idx === 0
                        ? "text-lg font-medium leading-relaxed text-white sm:text-xl"
                        : "text-[#A1A1AA]"
                    }
                  >
                    {paragraph}
                  </p>
                </RevealOnScroll>
              ))}
            </div>

            <RevealOnScroll delayMs={180} className="mt-14">
              <div className="border-t border-white/10 pt-8">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#477BFF]">
                  WHO I COLLABORATE WITH
                </p>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Remote freelance video editing tailored for:
                </p>
                <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                  {about.targetClients.map((client) => (
                    <div
                      key={client}
                      className="flex items-center gap-3 border-b border-white/[0.06] pb-3 text-sm font-medium text-white"
                    >
                      <span className="h-1 w-4 bg-[#477BFF]" />
                      <span>{client}</span>
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
