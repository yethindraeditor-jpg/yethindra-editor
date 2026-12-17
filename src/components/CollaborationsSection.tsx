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
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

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
      className="relative overflow-hidden border-t border-white/15 py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/20 pb-8 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                COLLABORATIONS
              </span>
              <BlurRevealText
                as="h2"
                text="WHO I COLLABORATE WITH"
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
              />
            </RevealOnScroll>

            <RevealOnScroll delayMs={90} variant="blur">
              <p className="mt-3 max-w-2xl text-base text-[#D4D2CE] sm:text-lg">
                Freelance / remote video editing tailored for:
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="blur">
            <div className="inline-flex items-center gap-3 self-start border-b-2 border-[#EEEEE6]/35 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#D4D2CE]">
              <Clapperboard className="h-3.5 w-3.5 text-[#EEEEE6]" />
              <span className="text-[#EEEEE6]">
                {String(clients.length).padStart(2, "0")} Creative Focus Areas
              </span>
              <span className="text-white/30">•</span>
              <span>{siteConfig.workPreference}</span>
            </div>
          </RevealOnScroll>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
                variant="blur"
                className={`h-full ${isLeadSpan ? "sm:col-span-2 lg:col-span-3" : ""}`}
              >
                <article
                  className={`group relative flex h-full flex-col justify-between overflow-hidden border border-white/18 bg-[#09090B]/80 backdrop-blur-md transition-colors duration-300 hover:border-[#EEEEE6]/60 ${
                    isLeadSpan
                      ? "p-7 sm:flex-row sm:items-center sm:gap-10 sm:p-8"
                      : "p-6 sm:p-7"
                  }`}
                >
                  <div className={isLeadSpan ? "sm:flex-1" : ""}>
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center border border-white/20 bg-[#000000] text-[#EEEEE6] transition-colors duration-300 group-hover:border-[#EEEEE6]">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#C7C5C2]">
                          {meta.tag}
                        </span>
                      </div>
                      <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium tracking-[0.18em] text-[#C7C5C2]">
                        {num}
                      </span>
                    </div>

                    <h3
                      className={`mt-6 font-[family-name:var(--font-editorial)] uppercase tracking-[0.04em] text-[#EEEEE6] ${
                        isLeadSpan ? "text-2xl sm:text-3xl" : "text-xl"
                      }`}
                    >
                      {client}
                    </h3>
                  </div>

                  <div
                    className={
                      isLeadSpan
                        ? "mt-3 sm:mt-0 sm:max-w-md sm:border-l sm:border-white/15 sm:pl-8"
                        : "mt-3"
                    }
                  >
                    <p className="text-sm leading-relaxed text-[#C7C5C2]">
                      {meta.detail}
                    </p>
                    <div className="mt-6 h-[2px] w-10 bg-white/25 transition-all duration-500 ease-out group-hover:w-full group-hover:bg-[#EEEEE6]" />
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
