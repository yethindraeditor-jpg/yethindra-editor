import {
  processData as defaultProcessData,
  type ProcessStep,
} from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

interface ProcessSectionProps {
  steps?: ProcessStep[];
}

export function ProcessSection({ steps }: ProcessSectionProps) {
  const processData = steps ?? defaultProcessData;

  return (
    <section
      id="process"
      className="relative border-t border-white/[0.08] bg-[#250D16] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <RevealOnScroll>
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#B7838F]">
              <span className="h-px w-6 bg-[#B7838F]" />
              WORKFLOW
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-bold uppercase tracking-tight text-[#F4EEE7] sm:text-5xl">
              MY CREATIVE PROCESS
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delayMs={90}>
            <p className="mt-3 text-base text-[#C9B9B0]">
              A structured four-stage workflow designed for smooth remote
              collaboration from initial idea to final master delivery.
            </p>
          </RevealOnScroll>
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {processData.map((item, idx) => (
            <RevealOnScroll key={item.step} delayMs={idx * 75}>
              <div className="group border-t border-white/15 pt-7 transition-colors duration-300 hover:border-[#D6A6B0]">
                <span className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-[#B7838F]">
                  {item.step}
                </span>

                <h3 className="mt-5 font-[family-name:var(--font-montserrat)] text-lg font-bold tracking-wide text-[#F4EEE7]">
                  {item.step} — {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#C9B9B0]">
                  {item.description}
                </p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
