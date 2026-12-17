import {
  AfterEffectsIcon,
  FilmoraIcon,
  PhotoshopIcon,
  PremiereProIcon,
} from "./BrandIcons";
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

interface EditingTool {
  id: string;
  name: string;
  category: string;
  description: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const STUDIO_TOOLS: EditingTool[] = [
  {
    id: "premiere-pro",
    name: "Adobe Premiere Pro",
    category: "PRIMARY NLE",
    description:
      "Multi-track timeline editing, narrative pacing, sound mixing, and broadcast-ready master exports.",
    Icon: PremiereProIcon,
  },
  {
    id: "after-effects",
    name: "Adobe After Effects",
    category: "MOTION & VFX",
    description:
      "Kinetic typography, animated logos, smooth speed-ramp compositing, and bespoke title design.",
    Icon: AfterEffectsIcon,
  },
  {
    id: "photoshop",
    name: "Adobe Photoshop",
    category: "KEY ART & DESIGN",
    description:
      "High-contrast thumbnails, promotional posters, retouching, and layered visual assets.",
    Icon: PhotoshopIcon,
  },
  {
    id: "filmora",
    name: "Wondershare Filmora",
    category: "RAPID SOCIAL CUTS",
    description:
      "Agile vertical cuts, clean visual effects layering, and fast turnaround edits for social campaigns.",
    Icon: FilmoraIcon,
  },
];

export function ToolsSection() {
  return (
    <section
      id="tools"
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/20 pb-8 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                SOFTWARE SUITE
              </span>
              <BlurRevealText
                as="h2"
                text="TOOLS I USE"
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
              />
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="blur">
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#D4D2CE]">
                Industry-standard editing, motion graphics, and visual design
                software powering every frame.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="blur">
            <div className="inline-flex items-center gap-3 self-start border-b-2 border-[#EEEEE6]/35 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#D4D2CE]">
              <span className="text-[#EEEEE6]">04 Studio Tools</span>
              <span className="text-white/30">•</span>
              <span>Production Pipeline</span>
            </div>
          </RevealOnScroll>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_TOOLS.map(({ id, name, category, description, Icon }, idx) => (
            <RevealOnScroll
              key={id}
              delayMs={idx * 70}
              variant="blur"
              className="h-full"
            >
              <article className="group flex h-full flex-col justify-between border border-white/18 bg-[#09090B]/80 p-6 backdrop-blur-md transition-colors duration-300 hover:border-[#EEEEE6]/60">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="transition-transform duration-300 ease-out group-hover:-translate-y-1">
                      <Icon className="h-12 w-12" />
                    </div>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#C7C5C2]">
                      {category}
                    </span>
                  </div>

                  <h3 className="mt-6 font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.04em] text-[#EEEEE6]">
                    {name}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#C7C5C2]">
                    {description}
                  </p>
                </div>

                <div className="mt-6 h-[2px] w-8 bg-white/25 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#EEEEE6]" />
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
