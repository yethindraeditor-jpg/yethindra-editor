import {
  Briefcase,
  Film,
  Frame,
  Heart,
  Hexagon,
  Image as ImageIcon,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { YoutubeIcon } from "./BrandIcons";
import {
  servicesData as defaultServicesData,
  type ServiceItem,
} from "@/data/portfolio";
import { BlurRevealText } from "./BlurRevealText";
import { ParallaxLayer } from "./ParallaxLayer";
import { RevealOnScroll } from "./RevealOnScroll";

const iconMap: Record<
  ServiceItem["iconName"],
  React.ComponentType<{ className?: string }>
> = {
  Smartphone,
  Youtube: YoutubeIcon,
  Film,
  Heart,
  Briefcase,
  Sparkles,
  Palette,
  Layers,
  Hexagon,
  Frame,
  Image: ImageIcon,
};

interface ServicesSectionProps {
  services?: ServiceItem[];
}

export function ServicesSection({ services }: ServicesSectionProps) {
  const servicesData = services ?? defaultServicesData;

  return (
    <section
      id="services"
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      {/* Oversized Editorial Watermark Statement */}
      <ParallaxLayer
        speed={0.08}
        maxOffset={32}
        className="pointer-events-none mx-auto max-w-7xl px-5 select-none sm:px-8"
      >
        <p
          aria-hidden="true"
          className="font-[family-name:var(--font-editorial)] text-[3.5rem] uppercase leading-none tracking-[0.04em] text-[#EEEEE6]/[0.05] sm:text-[7rem] lg:text-[9.5rem]"
        >
          SERVICES
        </p>
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Editorial Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll variant="blur">
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                  <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                  STUDIO CAPABILITIES
                </span>
                <BlurRevealText
                  as="h2"
                  text="WHAT I CREATE."
                  className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
                />
              </RevealOnScroll>

              <RevealOnScroll delayMs={90} variant="blur">
                <p className="mt-5 text-base leading-relaxed text-[#D4D2CE]">
                  Precision post-production, bespoke visual direction, color
                  grading, and motion craft engineered for creators, brands, and
                  modern cinema screens.
                </p>

                <div className="mt-8 border-t-2 border-white/25 pt-5">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#EEEEE6]">
                    {servicesData.length} Core Disciplines
                  </p>
                  <p className="mt-1 text-xs text-[#C7C5C2]">
                    Tailored freelance / remote editing workflow for creators
                    and businesses.
                  </p>
                </div>
              </RevealOnScroll>
            </div>
          </div>

          {/* Right Clean Monochrome Studio Cards Grid */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {servicesData.map((service, idx) => {
                const Icon = iconMap[service.iconName];
                const isLead = idx === 0 && servicesData.length % 2 === 1;

                return (
                  <RevealOnScroll
                    key={service.id}
                    delayMs={Math.min(idx * 55, 440)}
                    variant="blur"
                    className={`h-full ${isLead ? "sm:col-span-2" : ""}`}
                  >
                    <article
                      className={`group relative flex h-full flex-col justify-between border border-white/18 bg-[#09090B]/80 backdrop-blur-md transition-colors duration-300 hover:border-[#EEEEE6]/60 ${
                        isLead ? "p-7 sm:p-8" : "p-6 sm:p-7"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.2em] text-[#C7C5C2]">
                            {service.number}
                          </span>
                          <Icon className="h-5 w-5 text-[#C7C5C2] transition-colors duration-300 group-hover:text-[#EEEEE6]" />
                        </div>

                        <h3
                          className={`mt-5 font-[family-name:var(--font-editorial)] uppercase tracking-[0.04em] text-[#EEEEE6] ${
                            isLead ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                          }`}
                        >
                          {service.title}
                        </h3>

                        <p
                          className={`mt-2.5 leading-relaxed text-[#C7C5C2] ${
                            isLead ? "max-w-xl text-sm sm:text-base" : "text-sm"
                          }`}
                        >
                          {service.description}
                        </p>
                      </div>

                      <div className="mt-7 h-[2px] w-10 bg-white/25 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#EEEEE6]" />
                    </article>
                  </RevealOnScroll>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
