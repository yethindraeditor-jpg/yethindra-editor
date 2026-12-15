import { processData } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

export function ProcessSection() {
  return (
    <section
      id="process"
      className="relative border-t border-white/10 bg-[#0a0a0e] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealOnScroll className="max-w-3xl">
          <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
            MY CREATIVE PROCESS
          </span>
          <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            HOW I WORK.
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            A clear, collaborative four-step workflow designed for smooth remote
            production from first brief to final delivery.
          </p>
        </RevealOnScroll>

        <div className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Connecting timeline hairline on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-8 right-8 top-9 hidden h-px bg-gradient-to-r from-[#d4a853]/40 via-white/15 to-[#d4a853]/40 lg:block"
          />

          {processData.map((item, idx) => (
            <RevealOnScroll key={item.step} delayMs={idx * 90}>
              <div className="group relative flex h-full flex-col rounded-2xl border border-white/10 bg-[#111116] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#d4a853]/50">
                <div className="flex items-center justify-between">
                  <span className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[#d4a853]/50 bg-[#0a0a0e] font-[family-name:var(--font-jetbrains-mono)] text-sm font-bold text-[#f2cf84] transition-colors group-hover:bg-[#d4a853] group-hover:text-[#060608]">
                    {item.step}
                  </span>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                    Step {item.step}
                  </span>
                </div>

                <h3 className="mt-6 font-[family-name:var(--font-syne)] text-xl font-extrabold tracking-wide text-white">
                  {item.step} – {item.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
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
