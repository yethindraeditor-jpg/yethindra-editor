import { CheckCircle2 } from "lucide-react";
import { siteConfig, whyWorkWithMeData } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

export function WhyWorkWithMeSection() {
  return (
    <section
      id="why-me"
      className="relative border-t border-white/10 bg-[#060608] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <RevealOnScroll className="lg:col-span-5">
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
              WHY WORK WITH ME
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Crafted with Purpose &amp; Precision.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-400">
              Every project with {siteConfig.brandName} is built around clear
              communication, thoughtful storytelling, and dependable remote
              delivery.
            </p>

            <div className="mt-8 rounded-2xl border border-white/10 bg-[#111116] p-6">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.16em] text-[#f2cf84]">
                REMOTE FREELANCE COLLABORATION
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                Share footage via Google Drive, review cuts clearly, and receive
                polished final exports ready for Instagram, YouTube, websites,
                or event screens.
              </p>
            </div>
          </RevealOnScroll>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {whyWorkWithMeData.map((quality, idx) => (
              <RevealOnScroll
                key={quality.title}
                delayMs={(idx % 4) * 60}
                className={
                  idx === whyWorkWithMeData.length - 1 ? "sm:col-span-2" : ""
                }
              >
                <div className="group flex h-full items-start gap-4 rounded-2xl border border-white/10 bg-[#101015] p-5 transition-all duration-300 hover:border-[#d4a853]/50 hover:bg-[#15151d]">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#d4a853]/30 bg-[#d4a853]/10 text-[#f2cf84] transition-colors group-hover:bg-[#d4a853] group-hover:text-[#060608]">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-[family-name:var(--font-syne)] text-base font-bold text-white">
                      {quality.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                      {quality.description}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
