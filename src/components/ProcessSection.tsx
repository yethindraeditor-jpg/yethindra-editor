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
      className="relative border-t border-white/[0.08] bg-[#121216] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="max-w-3xl">
          <RevealOnScroll>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
              <span className="h-px w-6 bg-[#477BFF]" />
              MY CREATIVE PROCESS
            </span>
            <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-5xl">
              HOW I WORK.
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delayMs={90}>
            <p className="mt-3 text-base text-[#A1A1AA]">
              A clear, collaborative four-step workflow designed for smooth
              remote production from first brief to final delivery.
            </p>
          </RevealOnScroll>
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {processData.map((item, idx) => (
            <RevealOnScroll key={item.step} delayMs={idx * 75}>
              <div className="group border-t border-white/15 pt-7 transition-colors duration-300 hover:border-[#477BFF]">
                <span className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-[#477BFF]">
                  {item.step}
                </span>

                <h3 className="mt-5 font-[family-name:var(--font-space-grotesk)] text-xl font-bold tracking-wide text-white">
                  {item.step} – {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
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
