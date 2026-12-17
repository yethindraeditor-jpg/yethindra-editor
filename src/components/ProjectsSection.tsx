"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Film, Pause, Play, VideoOff } from "lucide-react";
import {
  projectsData as defaultProjectsData,
  type ProjectItem,
} from "@/data/portfolio";
import { hasPlayableVideoSource, resolveVideoSource } from "@/lib/video";
import { useStudioAudio } from "./AudioSystem";
import { RevealOnScroll } from "./RevealOnScroll";
import { VideoModal } from "./VideoModal";

interface ProjectsSectionProps {
  projects?: ProjectItem[];
  onSelectCategoryForInquiry?: (category: string) => void;
}

const PORTFOLIO_FILTERS = [
  "ALL",
  "SHOWREEL",
  "BUSINESS ADS",
  "CORPORATE",
  "AI VIDEO ADS",
  "MOTION GRAPHICS",
  "LOGO ANIMATION",
  "WEDDING",
  "SOCIAL MEDIA REELS",
] as const;

type GalleryFilter = (typeof PORTFOLIO_FILTERS)[number];

const VARIED_CARD_HEIGHTS = [
  "h-[390px] sm:h-[440px] lg:h-[480px]",
  "h-[365px] sm:h-[405px] lg:h-[435px] sm:mt-6",
  "h-[405px] sm:h-[455px] lg:h-[500px]",
  "h-[375px] sm:h-[420px] lg:h-[455px] sm:mt-4",
];

function matchesGalleryFilter(
  project: ProjectItem,
  filter: GalleryFilter
): boolean {
  if (filter === "ALL") return true;

  const text = `${project.title} ${project.description} ${project.deliverables.join(" ")}`.toLowerCase();

  switch (filter) {
    case "SHOWREEL":
      return project.category === "SHOWREEL";
    case "BUSINESS ADS":
      return (
        project.category === "BUSINESS & CORPORATE ADS" ||
        project.category === "WEBSITE & BRAND PROJECTS"
      );
    case "CORPORATE":
      return (
        (project.category === "BUSINESS & CORPORATE ADS" &&
          (project.id === "business-ad-01" ||
            text.includes("corporate") ||
            text.includes("brand commercial"))) ||
        project.id === "brand-01"
      );
    case "AI VIDEO ADS":
      return project.category === "AI VIDEO ADS";
    case "MOTION GRAPHICS":
      return (
        text.includes("motion") ||
        text.includes("animation") ||
        text.includes("neon vfx") ||
        text.includes("beat sync")
      );
    case "LOGO ANIMATION":
      return (
        text.includes("logo") ||
        project.id === "brand-02" ||
        project.id === "brand-01"
      );
    case "WEDDING":
      return (
        project.category === "WEDDING FILMS" ||
        project.category === "WEDDING TEASERS"
      );
    case "SOCIAL MEDIA REELS":
      return project.category === "INSTAGRAM REELS";
    default:
      return true;
  }
}

export function ProjectsSection({
  projects,
  onSelectCategoryForInquiry,
}: ProjectsSectionProps) {
  const projectsData = projects ?? defaultProjectsData;
  const { playSfx } = useStudioAudio();
  const [activeCategory, setActiveCategory] = useState<GalleryFilter>("ALL");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [stripPaused, setStripPaused] = useState(false);

  const connectedCount = useMemo(
    () =>
      projectsData.filter((p) =>
        hasPlayableVideoSource(p.googleDriveUrl, p.videoUrl)
      ).length,
    [projectsData]
  );

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const filter of PORTFOLIO_FILTERS) {
      counts[filter] = projectsData.filter((p) =>
        matchesGalleryFilter(p, filter)
      ).length;
    }
    return counts;
  }, [projectsData]);

  const filteredProjects = useMemo(
    () => projectsData.filter((p) => matchesGalleryFilter(p, activeCategory)),
    [activeCategory, projectsData]
  );

  // Build enough items per strip half so small category subsets still loop seamlessly across wide screens
  const loopHalfProjects = useMemo(() => {
    if (filteredProjects.length === 0) return [];
    const items: ProjectItem[] = [...filteredProjects];
    while (items.length < 7) {
      items.push(...filteredProjects);
    }
    return items;
  }, [filteredProjects]);

  const stripDurationSeconds = useMemo(
    () => Math.max(26, loopHalfProjects.length * 4.2),
    [loopHalfProjects.length]
  );

  const activeModalIndex = useMemo(
    () => filteredProjects.findIndex((p) => p.id === selectedProjectId),
    [filteredProjects, selectedProjectId]
  );

  const selectedProject =
    activeModalIndex >= 0 ? filteredProjects[activeModalIndex] : null;

  const handlePrev = () => {
    if (activeModalIndex < 0 || filteredProjects.length === 0) return;
    const prevIdx =
      (activeModalIndex - 1 + filteredProjects.length) %
      filteredProjects.length;
    setSelectedProjectId(filteredProjects[prevIdx].id);
  };

  const handleNext = () => {
    if (activeModalIndex < 0 || filteredProjects.length === 0) return;
    const nextIdx = (activeModalIndex + 1) % filteredProjects.length;
    setSelectedProjectId(filteredProjects[nextIdx].id);
  };

  const handleBookSimilar = (project: ProjectItem) => {
    setSelectedProjectId(null);
    onSelectCategoryForInquiry?.(project.category);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const renderStripCards = (duplicateCopy: boolean) =>
    loopHalfProjects.map((project, idx) => {
      const resolved = resolveVideoSource(
        project.googleDriveUrl,
        project.videoUrl
      );
      const hasVideo =
        resolved.kind !== "empty" && resolved.kind !== "error";

      const isPrivateWedding =
        project.category === "WEDDING FILMS" ||
        project.category === "WEDDING TEASERS";

      const isNativeVertical = project.aspectRatio === "9:16";
      const heightClasses =
        VARIED_CARD_HEIGHTS[idx % VARIED_CARD_HEIGHTS.length];

      return (
        <article
          key={`${duplicateCopy ? "dup" : "main"}-${activeCategory}-${project.id}-${idx}`}
          aria-hidden={duplicateCopy || undefined}
          data-cursor={hasVideo ? "play" : "view"}
          style={{ transformStyle: "preserve-3d" }}
          className={`group relative flex aspect-[9/16] w-[225px] shrink-0 flex-col justify-end overflow-hidden rounded-3xl border border-white/15 bg-[#181A20] shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-500 ease-out hover:z-20 hover:-translate-y-2 hover:scale-[1.045] hover:border-white/50 sm:w-[255px] lg:w-[275px] ${heightClasses}`}
        >
          {/* Video Thumbnail Layer */}
          {hasVideo ? (
            <button
              type="button"
              tabIndex={duplicateCopy ? -1 : 0}
              data-cursor="play"
              onClick={() => {
                playSfx("play");
                setSelectedProjectId(project.id);
              }}
              aria-label={`Play ${project.title}`}
              className="absolute inset-0 h-full w-full overflow-hidden bg-[#101114] text-left focus:outline-none"
            >
              {!isNativeVertical && (
                <Image
                  src={project.thumbnailUrl}
                  alt=""
                  fill
                  aria-hidden="true"
                  sizes="(max-width: 640px) 230px, 280px"
                  className="scale-110 object-cover opacity-25 blur-xl"
                />
              )}

              <Image
                src={project.thumbnailUrl}
                alt={duplicateCopy ? "" : project.title}
                fill
                sizes="(max-width: 640px) 230px, 280px"
                className={`transition-transform duration-700 ease-out group-hover:scale-105 ${
                  isNativeVertical ? "object-cover" : "object-contain p-3"
                }`}
              />

              {/* Dark gradient overlay for contrast & depth */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/25 to-[#101114]/45 transition-opacity duration-300 group-hover:opacity-90" />

              {/* Top metadata pills */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 bg-[#101114]/85 px-2.5 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] backdrop-blur-sm">
                  {project.aspectRatio}
                </span>
                <span className="rounded-full border border-white/25 bg-[#FFFFFF] px-2.5 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#101114] opacity-0 transition-all duration-300 group-hover:opacity-100">
                  PLAY
                </span>
              </div>

              {/* Hover Center Play Trigger */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-[#101114]/80 text-[#FFFFFF] opacity-85 backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:border-[#FFFFFF] group-hover:bg-[#FFFFFF] group-hover:text-[#101114] group-hover:opacity-100">
                  <Play className="ml-0.5 h-5 w-5 fill-current" />
                </span>
              </div>
            </button>
          ) : (
            <div className="absolute inset-0 h-full w-full overflow-hidden bg-[#101114]">
              <Image
                src={project.thumbnailUrl}
                alt={duplicateCopy ? "" : project.title}
                fill
                sizes="(max-width: 640px) 230px, 280px"
                className="object-contain p-3 opacity-25"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/55 to-[#101114]/45" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#181A20] text-[#A1A1AA]">
                  <VideoOff className="h-4 w-4" />
                </span>
                <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
                  {isPrivateWedding
                    ? "Private — Available on Request"
                    : "Video Unavailable"}
                </span>
              </div>
            </div>
          )}

          {/* Bottom Card Footer Overlay */}
          <div className="pointer-events-none relative z-10 mt-auto p-5">
            <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.15em] text-[#A1A1AA]">
              {project.category}
            </p>
            <h3 className="mt-1 line-clamp-2 font-[family-name:var(--font-montserrat)] text-base font-bold leading-snug text-[#FFFFFF] sm:text-lg">
              {project.title}
            </h3>

            <div className="pointer-events-auto mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-3">
              {hasVideo ? (
                <button
                  type="button"
                  tabIndex={duplicateCopy ? -1 : 0}
                  data-cursor="play"
                  onClick={() => {
                    playSfx("play");
                    setSelectedProjectId(project.id);
                  }}
                  className="inline-flex items-center gap-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:text-[#A1A1AA]"
                >
                  <Play className="h-3 w-3 fill-current" />
                  Watch
                </button>
              ) : (
                <span className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
                  Private Footage
                </span>
              )}

              <Link
                href={`/projects/${project.id}`}
                tabIndex={duplicateCopy ? -1 : 0}
                data-cursor="view"
                onClick={() => playSfx("click")}
                className="inline-flex items-center gap-1 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:text-[#FFFFFF]"
              >
                Details
                <ArrowUpRight className="h-3 w-3 text-[#FFFFFF]" />
              </Link>
            </div>
          </div>
        </article>
      );
    });

  return (
    <section
      id="projects"
      className="relative overflow-x-clip border-t border-white/[0.08] bg-[#101114] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="depth">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#A1A1AA]">
                <span className="h-px w-6 bg-white/50" />
                SELECTED WORK
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold uppercase tracking-tight text-[#FFFFFF] sm:text-5xl">
                PORTFOLIO GALLERY
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="depth">
              <p className="mt-3 max-w-2xl text-base text-[#A1A1AA]">
                Continuous 3D film-strip reel showcasing 9:16 cards in motion.
                Hover any card to pause and click to watch.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="depth">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3 border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
                <Film className="h-3.5 w-3.5 text-[#FFFFFF]" />
                <span className="text-[#FFFFFF]">
                  {connectedCount} Videos Connected
                </span>
                <span className="text-white/25">•</span>
                <span>{projectsData.length} Total</span>
              </div>

              <button
                type="button"
                aria-pressed={stripPaused}
                onClick={() => {
                  playSfx("click");
                  setStripPaused((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#181A20] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-white/50 hover:bg-[#22252D]"
              >
                {stripPaused ? (
                  <>
                    <Play className="h-3 w-3 fill-current" />
                    Resume Reel Strip
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" />
                    Pause Reel Strip
                  </>
                )}
              </button>
            </div>
          </RevealOnScroll>
        </div>

        {/* Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Video portfolio categories"
          className="mt-8 flex flex-wrap gap-2"
        >
          {PORTFOLIO_FILTERS.map((filter) => {
            const isActive = activeCategory === filter;
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  playSfx("click");
                  setActiveCategory(filter);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.1em] transition-all duration-200 ${
                  isActive
                    ? "bg-[#FFFFFF] text-[#101114]"
                    : "border border-white/12 bg-[#181A20] text-[#A1A1AA] hover:border-white/40 hover:text-[#FFFFFF]"
                }`}
              >
                <span>{filter}</span>
                <span className="opacity-70">({filterCounts[filter] ?? 0})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-bleed Seamless 3D Film-Strip Showcase */}
      <div
        className={`perspective-stage filmstrip-stage relative mt-12 w-full py-6 ${
          stripPaused ? "overflow-x-auto" : "overflow-x-clip"
        }`}
      >
        {/* Soft left & right vignette masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#101114] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#101114] to-transparent sm:w-20"
        />

        <div
          className={`flex w-max items-start ${
            stripPaused ? "px-5 sm:px-8" : "animate-filmstrip"
          }`}
          style={
            {
              "--strip-duration": `${stripDurationSeconds}s`,
            } as CSSProperties
          }
        >
          <div className="flex shrink-0 items-start gap-5 pr-5 sm:gap-6 sm:pr-6">
            {renderStripCards(false)}
          </div>
          {!stripPaused && (
            <div className="flex shrink-0 items-start gap-5 pr-5 sm:gap-6 sm:pr-6">
              {renderStripCards(true)}
            </div>
          )}
        </div>
      </div>

      <VideoModal
        project={selectedProject}
        onClose={() => setSelectedProjectId(null)}
        onPrev={handlePrev}
        onNext={handleNext}
        onBookSimilar={handleBookSimilar}
      />
    </section>
  );
}
