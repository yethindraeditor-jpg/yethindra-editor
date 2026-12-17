import {
  Briefcase,
  Calendar,
  Clapperboard,
  GraduationCap,
  Layers,
  Sparkles,
  Video,
} from "lucide-react";
import { YoutubeIcon } from "./BrandIcons";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";
import { Tilt3DCard } from "./Tilt3DCard";

interface CollaborationsSectionProps {
  config?: SiteConfig;
}

const COLLABORATION_META: Record<
  string,
  {
    tag: string;
    detail: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  "brands and businesses": {
    tag: "COMMERCIAL",
    detail:
      "Promotional films, product launch cuts, and cohesive campaign visuals crafted for clarity.",
    Icon: Briefcase,
  },
  "content creators": {
    tag: "SHORT-FORM",
    detail:
      "Sharp hooks, beat-accurate pacing, and expressive vertical storytelling built for retention.",
    Icon: Video,
  },
  youtubers: {
    tag: "LONG-FORM",
    detail:
      "Narrative episode editing, B-roll rhythm, motion callouts, and clean balanced audio.",
    Icon: YoutubeIcon,
  },
  influencers: {
    tag: "SOCIAL REELS",
    detail:
      "Stylish Instagram Reels, speed-ramps, and sound-designed edits tailored to personal style.",
    Icon: Sparkles,
  },
  "event organizers": {
    tag: "EVENTS & TEASERS",
    detail:
      "Dynamic highlight reels, atmospheric teasers, and invitation visuals for live audiences.",
    Icon: Calendar,
  },
  "educational institutions": {
    tag: "CAMPUS & LEARNING",
    detail:
      "Clear promotional edits, showcase stories, and structured visual presentations.",
    Icon: GraduationCap,
  },
  "creative agencies": {
    tag: "PRODUCTION SUPPORT",
    detail:
      "Dependable freelance post-production, motion graphics, and color grading via remote workflow.",
    Icon: Layers,
  },
};

export function CollaborationsSection({ config }: CollaborationsSectionProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const clients = siteConfig.about.targetClients;

  return (
    <section
      id="collaborations"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#14161B] py-24 sm:py-28"
    >
      {/* Subtle studio lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.045),transparent_58%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="depth">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                <span className="h-px w-6 bg-white/50" />
                COLLABORATIONS
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                WHO I COLLABORATE WITH
              </h2>
            </RevealOnScroll>

            <RevealOnScroll delayMs={90} variant="depth">
              <p className="mt-3 max-w-2xl text-base text-[#A1A1AA] sm:text-lg">
                Freelance / remote video editing tailored for:
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="depth">
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
              <Clapperboard className="h-3.5 w-3.5 text-[#FFFFFF]" />
              <span className="text-[#FFFFFF]">
                {String(clients.length).padStart(2, "0")} Creative Focus Areas
              </span>
              <span className="text-white/25">•</span>
              <span>{siteConfig.workPreference}</span>
            </div>
          </RevealOnScroll>
        </div>

        <div className="perspective-stage mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client, idx) => {
            const key = client.trim().toLowerCase();
            const meta = COLLABORATION_META[key] ?? {
              tag: "COLLABORATION",
              detail:
                "Remote video editing, motion polish, and clean storytelling tailored to your project.",
              Icon: Sparkles,
            };
            const Icon = meta.Icon;
            const num = String(idx + 1).padStart(2, "0");
            const isLeadSpan = idx === 0 && clients.length % 3 === 1;

            return (
              <RevealOnScroll
                key={client}
                delayMs={Math.min(idx * 65, 420)}
                variant="depth"
                className={`h-full ${isLeadSpan ? "sm:col-span-2 lg:col-span-3" : ""}`}
              >
                <Tilt3DCard maxTilt={6} className="group h-full rounded-2xl">
                  <article
                    className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-[#181A20] shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-colors duration-300 group-hover:border-white/35 ${
                      isLeadSpan
                        ? "p-7 sm:flex-row sm:items-center sm:gap-10 sm:p-8"
                        : "p-6 sm:p-7"
                    }`}
                  >
                    <div className={isLeadSpan ? "sm:flex-1" : ""}>
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#101114] text-[#FFFFFF] transition-transform duration-300 group-hover:scale-105 group-hover:border-white/40">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
                            {meta.tag}
                          </span>
                        </div>
                        <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.18em] text-[#A1A1AA]">
                          {num}
                        </span>
                      </div>

                      <h3
                        className={`mt-6 font-[family-name:var(--font-montserrat)] font-bold tracking-tight text-[#FFFFFF] ${
                          isLeadSpan ? "text-2xl sm:text-3xl" : "text-xl"
                        }`}
                      >
                        {client}
                      </h3>
                    </div>

                    <div
                      className={
                        isLeadSpan
                          ? "mt-3 sm:mt-0 sm:max-w-md sm:border-l sm:border-white/10 sm:pl-8"
                          : "mt-3"
                      }
                    >
                      <p className="text-sm leading-relaxed text-[#A1A1AA]">
                        {meta.detail}
                      </p>
                      <div className="mt-6 h-px w-10 bg-white/15 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#FFFFFF]" />
                    </div>
                  </article>
                </Tilt3DCard>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
