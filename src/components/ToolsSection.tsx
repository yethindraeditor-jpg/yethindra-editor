import {
  AfterEffectsIcon,
  FilmoraIcon,
  PhotoshopIcon,
  PremiereProIcon,
} from "./BrandIcons";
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
    category: "KEY ART & THUMBNAILS",
    description:
      "High-contrast YouTube thumbnails, promotional posters, retouching, and layered graphic assets.",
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
      className="relative border-t border-white/[0.08] bg-[#080808] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.2em] text-[#D4B475]">
                <span className="h-px w-6 bg-[#D4B475]" />
                SOFTWARE SUITE
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-cormorant)] text-4xl font-semibold tracking-tight text-[#F5F2EB] sm:text-5xl lg:text-[3.25rem]">
                TOOLS I USE
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90}>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#A39D93]">
                Industry-standard editing, motion graphics, and visual design
                tools powering every cut, grade, and thumbnail.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120}>
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A39D93]">
              <span className="text-[#F5F2EB]">04 Core Applications</span>
              <span className="text-white/20">•</span>
              <span>Creative Studio Pipeline</span>
            </div>
          </RevealOnScroll>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_TOOLS.map(({ id, name, category, description, Icon }, idx) => (
            <RevealOnScroll key={id} delayMs={idx * 70} className="h-full">
              <article className="group flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#121216] p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D4B475]/55 hover:bg-[#16161B]">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="transition-transform duration-300 ease-out group-hover:scale-105">
                      <Icon className="h-12 w-12" />
                    </div>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-semibold uppercase tracking-[0.16em] text-[#D4B475]">
                      {category}
                    </span>
                  </div>

                  <h3 className="mt-6 font-[family-name:var(--font-cormorant)] text-2xl font-semibold tracking-tight text-[#F5F2EB] transition-colors duration-200 group-hover:text-[#E4CA94]">
                    {name}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#A39D93]">
                    {description}
                  </p>
                </div>

                <div className="mt-6 h-px w-8 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#D4B475]" />
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
