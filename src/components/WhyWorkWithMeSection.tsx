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
      className="relative border-t border-white/[0.08] bg-[#32131E] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll>
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#B7838F]">
                  <span className="h-px w-6 bg-[#B7838F]" />
                  WHY WORK WITH ME
                </span>
                <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-bold tracking-tight text-[#F4EEE7] sm:text-4xl">
                  Crafted with Purpose &amp; Precision.
                </h2>
              </RevealOnScroll>

              <RevealOnScroll delayMs={90}>
                <p className="mt-4 text-base leading-relaxed text-[#C9B9B0]">
                  Every project with {siteConfig.brandName} is built around clear
                  communication, thoughtful storytelling, and dependable remote
                  delivery.
                </p>

                <div className="mt-10 border-l-2 border-[#B7838F] pl-5">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#F4EEE7]">
                    REMOTE FREELANCE COLLABORATION
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#C9B9B0]">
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
                <RevealOnScroll key={quality.title} delayMs={idx * 45}>
                  <div className="group grid gap-3 py-6 transition-colors duration-200 sm:grid-cols-12 sm:items-baseline sm:gap-6">
                    <div className="flex items-baseline gap-4 sm:col-span-5">
                      <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.16em] text-[#B7838F]">
                        0{idx + 1}
                      </span>
                      <h3 className="font-[family-name:var(--font-montserrat)] text-base font-bold text-[#F4EEE7] transition-colors duration-200 group-hover:text-[#D6A6B0] sm:text-lg">
                        {quality.title}
                      </h3>
                    </div>

                    <p className="text-sm leading-relaxed text-[#C9B9B0] sm:col-span-7">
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
