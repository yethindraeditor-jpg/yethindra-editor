import Image from "next/image";
import { Globe2, MapPin, Sparkles } from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

export function AboutSection() {
  const { about, ownerName, profession, location, brandName, workPreference } =
    siteConfig;

  return (
    <section
      id="about"
      className="relative border-t border-white/10 bg-[#0a0a0e] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Identity Card */}
          <RevealOnScroll className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-white/10 bg-[#111116] p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-5">
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.2em] text-[#f2cf84]">
                  {about.eyebrow}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Available
                </span>
              </div>

              <div className="mt-7 flex items-center gap-4 sm:gap-5">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-[#d4a853]/35 bg-[#08080c] shadow-[0_12px_35px_rgba(0,0,0,0.75),0_0_25px_rgba(212,168,83,0.14)] sm:h-24 sm:w-24">
                  <Image
                    src="/images/profile.webp"
                    alt={`${ownerName} — ${brandName}`}
                    fill
                    sizes="96px"
                    className="object-cover object-top"
                  />
                </div>

                <div className="min-w-0 space-y-1.5">
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                    {profession}
                  </p>
                  <h3 className="font-[family-name:var(--font-syne)] text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {ownerName}
                  </h3>
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs font-medium tracking-[0.12em] text-[#d4a853] sm:text-sm">
                    {brandName}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-white/10 pt-5 text-sm text-zinc-300">
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#d4a853]" />
                  <span>{location}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-4 w-4 shrink-0 text-[#d4a853]" />
                  <span>{workPreference}</span>
                </div>
              </div>

              <div className="mt-7 rounded-xl border border-white/10 bg-[#08080c] p-4">
                <div className="flex items-center gap-2 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-[#f2cf84]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Creative Journey
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                  Started learning video editing after 10th class and growing
                  through hands-on freelance editing, visual storytelling, and
                  creative experimentation.
                </p>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Narrative & Who I Work With */}
          <div className="lg:col-span-7">
            <RevealOnScroll>
              <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
                PERSONAL STORY
              </span>
              <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {about.headline}
              </h2>

              <div className="mt-7 space-y-5 text-base leading-relaxed text-zinc-300 sm:text-lg">
                {about.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? "text-lg font-medium text-white sm:text-xl"
                        : "text-zinc-300"
                    }
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={120} className="mt-12">
              <div className="rounded-2xl border border-white/10 bg-[#111116]/80 p-6 sm:p-8">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.18em] text-[#f2cf84]">
                  WHO I COLLABORATE WITH
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  Remote freelance video editing tailored for:
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {about.targetClients.map((client) => (
                    <span
                      key={client}
                      className="rounded-full border border-white/12 bg-[#08080c] px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-[#d4a853]/50 hover:text-[#f2cf84]"
                    >
                      {client}
                    </span>
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
