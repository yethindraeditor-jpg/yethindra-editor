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
import { ParallaxLayer } from "./ParallaxLayer";
import { RevealOnScroll } from "./RevealOnScroll";
import { Tilt3DCard } from "./Tilt3DCard";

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
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#181A20] py-24 sm:py-32"
    >
      {/* Oversized 3D Architectural Background Statement */}
      <ParallaxLayer
        speed={0.08}
        maxOffset={36}
        className="pointer-events-none mx-auto max-w-7xl px-5 select-none sm:px-8"
      >
        <p
          aria-hidden="true"
          className="font-[family-name:var(--font-montserrat)] text-[3.5rem] font-extrabold uppercase leading-none tracking-[-0.04em] text-white/[0.04] sm:text-[7rem] lg:text-[10rem]"
        >
          SERVICES
        </p>
      </ParallaxLayer>

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Agency Editorial Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <RevealOnScroll variant="depth">
                <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                  <span className="h-px w-6 bg-white/50" />
                  STUDIO CAPABILITIES
                </span>
                <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                  WHAT I CREATE.
                </h2>
              </RevealOnScroll>

              <RevealOnScroll delayMs={90} variant="depth">
                <p className="mt-5 text-base leading-relaxed text-[#A1A1AA]">
                  Precision post-production, bespoke visual direction, color
                  grading, and motion craft engineered for creators, brands, and
                  modern cinema screens.
                </p>

                <div className="mt-8 border-t border-white/12 pt-6">
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.16em] text-[#FFFFFF]">
                    {servicesData.length} Core Disciplines
                  </p>
                  <p className="mt-1 text-xs text-[#A1A1AA]">
                    Tailored freelance / remote editing workflow for creators
                    and businesses.
                  </p>
                </div>
              </RevealOnScroll>
            </div>
          </div>

          {/* Right 3D Studio Cards Grid */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {servicesData.map((service, idx) => {
                const Icon = iconMap[service.iconName];
                const isLead = idx === 0 && servicesData.length % 2 === 1;

                return (
                  <RevealOnScroll
                    key={service.id}
                    delayMs={Math.min(idx * 55, 440)}
                    variant="depth"
                    className={`h-full ${isLead ? "sm:col-span-2" : ""}`}
                  >
                    <Tilt3DCard maxTilt={6} className="group h-full rounded-2xl">
                      <article
                        className={`relative flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#101114] shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition-colors duration-300 group-hover:border-white/35 ${
                          isLead ? "p-7 sm:p-8" : "p-6 sm:p-7"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.2em] text-[#A1A1AA]">
                              {service.number}
                            </span>
                            <Icon className="h-5 w-5 text-[#A1A1AA] transition-transform duration-300 group-hover:scale-110 group-hover:text-[#FFFFFF]" />
                          </div>

                          <h3
                            className={`mt-6 font-[family-name:var(--font-montserrat)] font-bold tracking-tight text-[#FFFFFF] ${
                              isLead ? "text-xl sm:text-2xl" : "text-lg sm:text-xl"
                            }`}
                          >
                            {service.title}
                          </h3>

                          <p
                            className={`mt-2.5 leading-relaxed text-[#A1A1AA] ${
                              isLead ? "max-w-xl text-sm sm:text-base" : "text-sm"
                            }`}
                          >
                            {service.description}
                          </p>
                        </div>

                        <div className="mt-7 h-px w-10 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#FFFFFF]" />
                      </article>
                    </Tilt3DCard>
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
