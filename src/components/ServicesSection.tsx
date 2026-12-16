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
      className="relative border-t border-white/[0.08] bg-[#080808] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Agency Editorial Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
                  <span className="h-px w-6 bg-[#477BFF]" />
                  STUDIO CAPABILITIES
                </span>
                <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  WHAT I CREATE.
                </h2>
              </RevealOnScroll>

              <RevealOnScroll delayMs={90}>
                <p className="mt-5 text-base leading-relaxed text-[#A1A1AA]">
                  Precision post-production, bespoke visual direction, colour
                  grading, and motion craft engineered for creators, brands, and
                  modern cinema screens.
                </p>

                <div className="mt-8 border-t border-white/10 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white">
                    {servicesData.length} Core Disciplines
                  </p>
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    Tailored remote editing workflow for international and local
                    clients.
                  </p>
                </div>
              </RevealOnScroll>
            </div>
          </div>

          {/* Right Architectural Hairline Studio Grid (1 flagship + 10 = 11 balanced cells) */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/10 sm:grid-cols-2">
              {servicesData.map((service, idx) => {
                const Icon = iconMap[service.iconName];
                const isLead = idx === 0;

                return (
                  <RevealOnScroll
                    key={service.id}
                    delayMs={Math.min(idx * 55, 495)}
                    className={`h-full bg-[#121216] ${isLead ? "sm:col-span-2" : ""}`}
                  >
                    <article
                      className={`group relative flex h-full flex-col justify-between bg-[#121216] transition-colors duration-300 hover:bg-[#17171D] ${
                        isLead ? "p-7 sm:p-9" : "p-6 sm:p-7"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold tracking-[0.2em] text-[#477BFF]">
                            {service.number}
                          </span>
                          <Icon className="h-5 w-5 text-[#A1A1AA] transition-colors duration-300 group-hover:text-[#477BFF]" />
                        </div>

                        <h3
                          className={`mt-6 font-[family-name:var(--font-space-grotesk)] font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-[#477BFF] ${
                            isLead ? "text-2xl sm:text-3xl" : "text-xl"
                          }`}
                        >
                          {service.title}
                        </h3>

                        <p
                          className={`mt-3 leading-relaxed text-[#A1A1AA] ${
                            isLead ? "max-w-xl text-sm sm:text-base" : "text-sm"
                          }`}
                        >
                          {service.description}
                        </p>
                      </div>

                      <div className="mt-7 h-px w-10 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#477BFF]" />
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
