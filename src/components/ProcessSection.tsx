import {
  processData as defaultProcessData,
  type ProcessStep,
} from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";
import { Tilt3DCard } from "./Tilt3DCard";

interface ProcessSectionProps {
  steps?: ProcessStep[];
}

export function ProcessSection({ steps }: ProcessSectionProps) {
  const processData = steps ?? defaultProcessData;

  return (
    <section
      id="process"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#101114] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <RevealOnScroll variant="depth">
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
              <span className="h-px w-6 bg-white/50" />
              WORKFLOW
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
              MY CREATIVE PROCESS
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delayMs={90} variant="depth">
            <p className="mt-3 text-base text-[#A1A1AA]">
              A structured four-stage workflow designed for smooth remote
              collaboration from initial idea to final master delivery.
            </p>
          </RevealOnScroll>
        </div>

        <div className="relative mt-14">
          {/* Subtle animated studio timeline track on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-12 left-12 hidden h-px bg-gradient-to-r from-white/10 via-white/30 to-white/10 lg:block"
          />

          <div className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {processData.map((item, idx) => (
              <RevealOnScroll
                key={item.step}
                delayMs={idx * 85}
                variant="depth"
                className="h-full"
              >
                <Tilt3DCard maxTilt={6} className="group h-full rounded-2xl">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-white/12 bg-[#181A20] p-7 shadow-[0_18px_45px_rgba(0,0,0,0.4)] transition-colors duration-300 group-hover:border-white/35">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-[#FFFFFF]">
                          {item.step}
                        </span>
                        <span className="h-2.5 w-2.5 rounded-full border border-white/40 bg-[#101114] transition-colors duration-300 group-hover:bg-[#FFFFFF]" />
                      </div>

                      <h3 className="mt-5 font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-wide text-[#FFFFFF]">
                        {item.step} — {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 h-px w-10 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#FFFFFF]" />
                  </div>
                </Tilt3DCard>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
