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
      className="relative border-t border-white/[0.08] bg-[#461827] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#D6A6B0]">
                <span className="h-px w-6 bg-[#B7838F]" />
                SOFTWARE SUITE
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-bold uppercase tracking-tight text-[#F4EEE7] sm:text-5xl">
                TOOLS I USE
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90}>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#C9B9B0]">
                Industry-standard editing, motion graphics, and visual design
                software powering every frame.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120}>
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#C9B9B0]">
              <span className="text-[#F4EEE7]">04 Studio Tools</span>
              <span className="text-white/25">•</span>
              <span>Production Pipeline</span>
            </div>
          </RevealOnScroll>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_TOOLS.map(({ id, name, category, description, Icon }, idx) => (
            <RevealOnScroll key={id} delayMs={idx * 70} className="h-full">
              <article className="group flex h-full flex-col justify-between rounded-xl border border-white/12 bg-[#32131E] p-6 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-[#D6A6B0]/70 hover:bg-[#3A1623]">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="transition-transform duration-300 ease-out group-hover:scale-105">
                      <Icon className="h-12 w-12" />
                    </div>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#D6A6B0]">
                      {category}
                    </span>
                  </div>

                  <h3 className="mt-6 font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-tight text-[#F4EEE7] transition-colors duration-200 group-hover:text-[#D6A6B0]">
                    {name}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#C9B9B0]">
                    {description}
                  </p>
                </div>

                <div className="mt-6 h-px w-8 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#B7838F]" />
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
