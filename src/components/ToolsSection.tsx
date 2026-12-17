import {
  AfterEffectsIcon,
  FilmoraIcon,
  PhotoshopIcon,
  PremiereProIcon,
} from "./BrandIcons";
import { RevealOnScroll } from "./RevealOnScroll";
import { Tilt3DCard } from "./Tilt3DCard";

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
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#101114] py-24 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="depth">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                <span className="h-px w-6 bg-white/50" />
                SOFTWARE SUITE
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                TOOLS I USE
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="depth">
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#A1A1AA]">
                Industry-standard editing, motion graphics, and visual design
                software powering every frame.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="depth">
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
              <span className="text-[#FFFFFF]">04 Studio Tools</span>
              <span className="text-white/25">•</span>
              <span>Production Pipeline</span>
            </div>
          </RevealOnScroll>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STUDIO_TOOLS.map(({ id, name, category, description, Icon }, idx) => (
            <RevealOnScroll
              key={id}
              delayMs={idx * 70}
              variant="depth"
              className="h-full"
            >
              <Tilt3DCard maxTilt={8} className="group h-full rounded-2xl">
                <article
                  style={{ animationDelay: `${idx * 350}ms` }}
                  className="animate-float-3d flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#181A20] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-colors duration-300 group-hover:border-white/35"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div
                        style={{ animationDelay: `${idx * 450}ms` }}
                        className="animate-float-3d transition-transform duration-300 ease-out group-hover:scale-110"
                      >
                        <Icon className="h-12 w-12" />
                      </div>
                      <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
                        {category}
                      </span>
                    </div>

                    <h3 className="mt-6 font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-tight text-[#FFFFFF]">
                      {name}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                      {description}
                    </p>
                  </div>

                  <div className="mt-6 h-px w-8 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#FFFFFF]" />
                </article>
              </Tilt3DCard>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
