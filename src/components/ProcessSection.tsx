import {
  processData as defaultProcessData,
  type ProcessStep,
} from "@/data/portfolio";
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

interface ProcessSectionProps {
  steps?: ProcessStep[];
}

export function ProcessSection({ steps }: ProcessSectionProps) {
  const processData = steps ?? defaultProcessData;

  return (
    <section
      id="process"
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Reference Slide 8 Monumental Typographic Statement + Experience Metric */}
        <div className="mb-16 grid gap-10 border-b-2 border-white/25 pb-14 text-center sm:grid-cols-2 sm:gap-12">
          <RevealOnScroll variant="blur">
            <div className="flex flex-col items-center justify-center">
              <BlurRevealText
                as="p"
                text="03"
                className="font-[family-name:var(--font-editorial)] text-6xl leading-none tracking-[0.04em] text-[#EEEEE6] sm:text-8xl"
              />
              <BlurRevealText
                as="p"
                text="MONTHS EXPERIENCE"
                baseDelayMs={100}
                className="mt-3 font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.14em] text-[#EEEEE6] sm:text-2xl"
              />
              <p className="mt-2 max-w-xs text-xs text-[#C7C5C2] sm:text-sm">
                Focused hands-on post-production across Reels, ads, and AI visual stories
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={100} variant="blur">
            <div className="flex flex-col items-center justify-center">
              <BlurRevealText
                as="p"
                text="04"
                className="font-[family-name:var(--font-editorial)] text-6xl leading-none tracking-[0.04em] text-[#EEEEE6] sm:text-8xl"
              />
              <BlurRevealText
                as="p"
                text="STAGE WORKFLOW"
                baseDelayMs={100}
                className="mt-3 font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.14em] text-[#EEEEE6] sm:text-2xl"
              />
              <p className="mt-2 max-w-xs text-xs text-[#C7C5C2] sm:text-sm">
                Structured remote collaboration from initial vision to final export
              </p>
            </div>
          </RevealOnScroll>
        </div>

        <div className="max-w-3xl">
          <RevealOnScroll variant="blur">
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
              <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
              WORKFLOW
            </span>
            <BlurRevealText
              as="h2"
              text="MY CREATIVE PROCESS"
              className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
            />
          </RevealOnScroll>
          <RevealOnScroll delayMs={90} variant="blur">
            <p className="mt-3 text-base text-[#D4D2CE]">
              A structured four-stage workflow designed for smooth remote
              collaboration from initial idea to final master delivery.
            </p>
          </RevealOnScroll>
        </div>

        <div className="relative mt-12">
          <div className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {processData.map((item, idx) => (
              <RevealOnScroll
                key={item.step}
                delayMs={idx * 85}
                variant="blur"
                className="h-full"
              >
                <div className="group flex h-full flex-col justify-between border border-white/18 bg-[#09090B]/80 p-7 backdrop-blur-md transition-colors duration-300 hover:border-[#EEEEE6]/60">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-[family-name:var(--font-editorial)] text-3xl tracking-tight text-[#EEEEE6]">
                        {item.step}
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full border border-[#EEEEE6]/50 bg-[#000000] transition-colors duration-300 group-hover:bg-[#EEEEE6]" />
                    </div>

                    <h3 className="mt-5 font-[family-name:var(--font-editorial)] text-lg uppercase tracking-[0.06em] text-[#EEEEE6]">
                      {item.step} — {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#C7C5C2]">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 h-[2px] w-10 bg-white/25 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#EEEEE6]" />
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
