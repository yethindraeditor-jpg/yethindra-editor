import {
  siteConfig as defaultSiteConfig,
  whyWorkWithMeData as defaultWhyWorkWithMeData,
  type QualityItem,
  type SiteConfig,
} from "@/data/portfolio";
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

interface WhyWorkWithMeSectionProps {
  config?: SiteConfig;
  qualities?: QualityItem[];
}

export function WhyWorkWithMeSection({
  config,
  qualities,
}: WhyWorkWithMeSectionProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const whyWorkWithMeData = qualities ?? defaultWhyWorkWithMeData;

  return (
    <section
      id="why-me"
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll variant="blur">
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                  <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                  WHY WORK WITH ME
                </span>
                <BlurRevealText
                  as="h2"
                  text="CRAFTED WITH PURPOSE & PRECISION."
                  className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-4xl"
                />
              </RevealOnScroll>

              <RevealOnScroll delayMs={90} variant="blur">
                <p className="mt-4 text-base leading-relaxed text-[#D4D2CE]">
                  Every project with {siteConfig.brandName} is built around clear
                  communication, thoughtful storytelling, and dependable remote
                  delivery.
                </p>

                <div className="mt-8 border-l-2 border-[#EEEEE6]/65 pl-5">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#EEEEE6]">
                    REMOTE FREELANCE COLLABORATION
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#C7C5C2]">
                    Share footage via Google Drive, review cuts clearly, and
                    receive polished final exports ready for Instagram, YouTube,
                    websites, or event screens.
                  </p>
                </div>
              </RevealOnScroll>
            </div>
          </div>

          {/* Right Reference Slide 6 Bulleted Editorial Craft Breakdown */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-white/15 border-y-2 border-white/25 bg-[#09090B]/60 px-6 backdrop-blur-sm sm:px-8">
              {whyWorkWithMeData.map((quality, idx) => (
                <RevealOnScroll key={quality.title} delayMs={idx * 45} variant="blur">
                  <li className="group grid gap-3 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                    <div className="flex items-baseline gap-4 sm:col-span-5">
                      <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.16em] text-[#C7C5C2]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-[family-name:var(--font-editorial)] text-lg uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-xl">
                        {quality.title}
                      </h3>
                    </div>

                    <p className="text-sm leading-relaxed text-[#D4D2CE] sm:col-span-7">
                      {quality.description}
                    </p>
                  </li>
                </RevealOnScroll>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
