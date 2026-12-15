import {
  Briefcase,
  Clapperboard,
  Film,
  Heart,
  Hexagon,
  Image as ImageIcon,
  Layers,
  Palette,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { YoutubeIcon } from "./BrandIcons";
import { servicesData, type ServiceItem } from "@/data/portfolio";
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
  Clapperboard,
  Palette,
  Layers,
  Hexagon,
  Image: ImageIcon,
};

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative border-t border-white/10 bg-[#060608] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealOnScroll className="max-w-3xl">
          <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
            SERVICES
          </span>
          <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            WHAT I CREATE.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            End-to-end freelance editing, colour grading, motion graphics, AI
            video creation, and visual design tailored for modern screens.
          </p>
        </RevealOnScroll>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {servicesData.map((service, idx) => {
            const Icon = iconMap[service.iconName];
            return (
              <RevealOnScroll
                key={service.id}
                delayMs={(idx % 4) * 60}
                className="h-full"
              >
                <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#101015] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#d4a853]/55 hover:bg-[#15151d]">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#d4a853]/0 to-transparent transition-all duration-300 group-hover:via-[#d4a853]/85" />

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d4a853]/25 bg-[#d4a853]/10 text-[#f2cf84] transition-all duration-300 group-hover:scale-105 group-hover:bg-[#d4a853] group-hover:text-[#060608]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-600 transition-colors group-hover:text-[#d4a853]">
                        {service.number}
                      </span>
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-syne)] text-lg font-bold leading-snug text-white transition-colors group-hover:text-[#f2cf84]">
                      {service.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                      {service.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
