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
      className="relative border-t border-white/[0.08] bg-[#461827] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Agency Editorial Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll>
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#D6A6B0]">
                  <span className="h-px w-6 bg-[#B7838F]" />
                  STUDIO CAPABILITIES
                </span>
                <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-bold uppercase tracking-tight text-[#F4EEE7] sm:text-5xl">
                  WHAT I DO
                </h2>
              </RevealOnScroll>

              <RevealOnScroll delayMs={90}>
                <p className="mt-5 text-base leading-relaxed text-[#C9B9B0]">
                  Precision post-production, bespoke visual direction, color
                  grading, and motion craft engineered for creators, brands, and
                  modern cinema screens.
                </p>

                <div className="mt-8 border-t border-white/12 pt-6">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#F4EEE7]">
                    {servicesData.length} Core Disciplines
                  </p>
                  <p className="mt-1 text-xs text-[#C9B9B0]">
                    Tailored freelance / remote editing workflow for creators
                    and businesses.
                  </p>
                </div>
              </RevealOnScroll>
            </div>
          </div>

          {/* Right Architectural Hairline Studio Grid (1 lead + 6 = 7 balanced cells) */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/12 bg-white/12 sm:grid-cols-2">
              {servicesData.map((service, idx) => {
                const Icon = iconMap[service.iconName];
                const isLead = idx === 0 && servicesData.length % 2 === 1;

                return (
                  <RevealOnScroll
                    key={service.id}
                    delayMs={Math.min(idx * 55, 440)}
                    className={`h-full bg-[#32131E] ${isLead ? "sm:col-span-2" : ""}`}
                  >
                    <article
                      className={`group relative flex h-full flex-col justify-between bg-[#32131E] transition-colors duration-300 hover:bg-[#3B1724] ${
                        isLead ? "p-7 sm:p-8" : "p-6 sm:p-7"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.2em] text-[#D6A6B0]">
                            {service.number}
                          </span>
                          <Icon className="h-5 w-5 text-[#C9B9B0] transition-colors duration-300 group-hover:text-[#D6A6B0]" />
                        </div>

                        <h3
                          className={`mt-6 font-[family-name:var(--font-montserrat)] font-bold tracking-tight text-[#F4EEE7] transition-colors duration-200 group-hover:text-[#D6A6B0] ${
                            isLead ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                          }`}
                        >
                          {service.title}
                        </h3>

                        <p
                          className={`mt-2.5 leading-relaxed text-[#C9B9B0] ${
                            isLead ? "max-w-xl text-sm sm:text-base" : "text-sm"
                          }`}
                        >
                          {service.description}
                        </p>
                      </div>

                      <div className="mt-7 h-px w-10 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#B7838F]" />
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
