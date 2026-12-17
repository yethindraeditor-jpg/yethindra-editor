import Image from "next/image";
import { Clock, Globe2, MapPin } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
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
      className="relative border-t border-white/[0.08] bg-[#32131E] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Identity Card */}
          <RevealOnScroll className="lg:col-span-5">
            <div className="sticky top-28 rounded-xl border border-white/10 bg-[#250D16] p-7 sm:p-9">
              <div className="flex items-center justify-between border-b border-white/10 pb-5">
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#B7838F]">
                  {about.eyebrow}
                </span>
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C9B9B0]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B7838F]" />
                  {workPreference}
                </span>
              </div>

              <div className="mt-7 flex items-center gap-5">
                <div className="group relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#B7838F]/35 bg-[#32131E] sm:h-24 sm:w-24">
                  <Image
                    src={hero.profileImage || "/images/profile.webp"}
                    alt={`${ownerName} — ${brandName}`}
                    fill
                    sizes="96px"
                    className="animate-image-reveal object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#C9B9B0]">
                    {profession}
                  </p>
                  <h3 className="font-[family-name:var(--font-montserrat)] text-xl font-bold tracking-tight text-[#F4EEE7] sm:text-2xl">
                    {ownerName}
                  </h3>
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.12em] text-[#D6A6B0]">
                    {brandName}
                  </p>
                </div>
              </div>

              <div className="mt-7 space-y-3 border-t border-white/10 pt-5 text-sm text-[#C9B9B0]">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-[#B7838F]" />
                  <span className="font-medium text-[#F4EEE7]">
                    {experienceBadge}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B7838F]" />
                  <span className="text-[#F4EEE7]">{location}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Globe2 className="h-4 w-4 shrink-0 text-[#B7838F]" />
                  <span>{workPreference}</span>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Editorial Narrative */}
          <div className="lg:col-span-7">
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#B7838F]">
                <span className="h-px w-6 bg-[#B7838F]" />
                CREATIVE PROFILE
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-bold uppercase tracking-tight text-[#F4EEE7] sm:text-5xl">
                {about.headline}
              </h2>
            </RevealOnScroll>

            <div className="mt-8 space-y-5 font-[family-name:var(--font-dm-sans)] text-base leading-relaxed text-[#C9B9B0] sm:text-lg">
              {about.paragraphs.map((paragraph, idx) => (
                <RevealOnScroll key={idx} delayMs={60 + idx * 55}>
                  <p
                    className={
                      idx === 0
                        ? "text-lg font-medium leading-relaxed text-[#F4EEE7] sm:text-xl"
                        : "text-[#C9B9B0]"
                    }
                  >
                    {paragraph}
                  </p>
                </RevealOnScroll>
              ))}
            </div>

            <RevealOnScroll delayMs={180} className="mt-14">
              <div className="border-t border-white/10 pt-8">
                <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.18em] text-[#B7838F]">
                  WHO I COLLABORATE WITH
                </p>
                <p className="mt-2 text-sm text-[#C9B9B0]">
                  Freelance / remote video editing tailored for:
                </p>
                <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                  {about.targetClients.map((client) => (
                    <div
                      key={client}
                      className="flex items-center gap-3 border-b border-white/[0.08] pb-3 text-sm font-medium text-[#F4EEE7]"
                    >
                      <span className="h-px w-4 bg-[#B7838F]" />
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
