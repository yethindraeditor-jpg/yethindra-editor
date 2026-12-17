import {
  siteConfig as defaultSiteConfig,
  whyWorkWithMeData as defaultWhyWorkWithMeData,
  type QualityItem,
  type SiteConfig,
} from "@/data/portfolio";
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
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#181A20] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll variant="depth">
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                  <span className="h-px w-6 bg-white/50" />
                  WHY WORK WITH ME
                </span>
                <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold tracking-tight text-[#FFFFFF] sm:text-4xl">
                  Crafted with Purpose &amp; Precision.
                </h2>
              </RevealOnScroll>

              <RevealOnScroll delayMs={90} variant="depth">
                <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
                  Every project with {siteConfig.brandName} is built around clear
                  communication, thoughtful storytelling, and dependable remote
                  delivery.
                </p>

                <div className="mt-10 border-l-2 border-white/40 pl-5">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]">
                    REMOTE FREELANCE COLLABORATION
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
                    Share footage via Google Drive, review cuts clearly, and
                    receive polished final exports ready for Instagram, YouTube,
                    websites, or event screens.
                  </p>
                </div>
              </RevealOnScroll>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-white/10 border-y border-white/10">
              {whyWorkWithMeData.map((quality, idx) => (
                <RevealOnScroll key={quality.title} delayMs={idx * 45} variant="depth">
                  <div className="group grid gap-3 py-6 transition-colors duration-200 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                    <div className="flex items-baseline gap-4 sm:col-span-5">
                      <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.16em] text-[#A1A1AA]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-[family-name:var(--font-montserrat)] text-base font-bold text-[#FFFFFF] sm:text-lg">
                        {quality.title}
                      </h3>
                    </div>

                    <p className="text-sm leading-relaxed text-[#A1A1AA] sm:col-span-7">
                      {quality.description}
                    </p>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
