"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Film, Pause, Play, VideoOff } from "lucide-react";
import {
  projectsData as defaultProjectsData,
  type ProjectItem,
} from "@/data/portfolio";
import { hasPlayableVideoSource, resolveVideoSource } from "@/lib/video";
import { useStudioAudio } from "./AudioSystem";
import { BlurRevealText } from "./BlurRevealText";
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
  "h-[360px] sm:h-[430px] lg:h-[480px]",
  "h-[340px] sm:h-[400px] lg:h-[435px] mt-4 sm:mt-6",
  "h-[375px] sm:h-[450px] lg:h-[500px]",
  "h-[350px] sm:h-[415px] lg:h-[455px] mt-3 sm:mt-4",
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

  const trackRef = useRef<HTMLDivElement>(null);
  const primarySetRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const hoverPausedRef = useRef(false);
  const touchPausedRef = useRef(false);
  const modalOpenRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number; swiping: boolean } | null>(
    null
  );
  const didTouchDragRef = useRef(false);

  useEffect(() => {
    modalOpenRef.current = Boolean(selectedProjectId);
  }, [selectedProjectId]);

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

  // Build enough items per half so small categories still form a continuous looping strip
  const loopHalfProjects = useMemo(() => {
    if (filteredProjects.length === 0) return [];
    const items: ProjectItem[] = [...filteredProjects];
    while (items.length < 7) {
      items.push(...filteredProjects);
    }
    return items;
  }, [filteredProjects]);

  // Continuous 60fps right-to-left RAF loop (works on desktop, tablet & mobile; supports manual touch drag)
  useEffect(() => {
    offsetRef.current = 0;
    if (trackRef.current) {
      trackRef.current.style.transform = "translate3d(0, 0, 0)";
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let rafId = 0;
    let lastTs = performance.now();
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const track = trackRef.current;
      const firstHalf = primarySetRef.current;
      if (track && firstHalf) {
        const halfWidth = firstHalf.offsetWidth;
        if (halfWidth > 0) {
          if (
            !stripPaused &&
            !hoverPausedRef.current &&
            !touchPausedRef.current &&
            !modalOpenRef.current
          ) {
            offsetRef.current += speedPxPerSec * dt;
          }
          offsetRef.current =
            ((offsetRef.current % halfWidth) + halfWidth) % halfWidth;
          track.style.transform = `translate3d(-${offsetRef.current.toFixed(
            2
          )}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stripPaused, loopHalfProjects]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchPausedRef.current = true;
    didTouchDragRef.current = false;
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      swiping: false,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    const start = touchStartRef.current;
    const track = trackRef.current;
    const firstHalf = primarySetRef.current;
    if (!touch || !start || !track || !firstHalf) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (!start.swiping && Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
      start.swiping = true;
      didTouchDragRef.current = true;
    }

    if (start.swiping) {
      const halfWidth = firstHalf.offsetWidth;
      if (halfWidth > 0) {
        offsetRef.current =
          (((offsetRef.current - dx) % halfWidth) + halfWidth) % halfWidth;
        track.style.transform = `translate3d(-${offsetRef.current.toFixed(
          2
        )}px, 0, 0)`;
      }
      start.x = touch.clientX;
      start.y = touch.clientY;
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
    setTimeout(() => {
      touchPausedRef.current = false;
      didTouchDragRef.current = false;
    }, 180);
  };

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
          className={`group relative flex aspect-[9/16] w-[205px] shrink-0 flex-col justify-end overflow-hidden rounded-3xl border border-white/15 bg-[#181A20] shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-all duration-500 ease-out hover:z-20 hover:-translate-y-2 hover:scale-[1.045] hover:border-white/50 sm:w-[250px] lg:w-[275px] ${heightClasses}`}
        >
          {/* Video Thumbnail Layer */}
          {hasVideo ? (
            <button
              type="button"
              tabIndex={duplicateCopy ? -1 : 0}
              data-cursor="play"
              onClick={() => {
                if (didTouchDragRef.current) return;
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
                  sizes="(max-width: 640px) 210px, 280px"
                  className="scale-110 object-cover opacity-25 blur-xl"
                />
              )}

              <Image
                src={project.thumbnailUrl}
                alt={duplicateCopy ? "" : project.title}
                fill
                sizes="(max-width: 640px) 210px, 280px"
                className={`transition-transform duration-700 ease-out group-hover:scale-105 ${
                  isNativeVertical ? "object-cover" : "object-contain p-3"
                }`}
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/25 to-[#101114]/45 transition-opacity duration-300 group-hover:opacity-90" />

              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="rounded-full border border-white/15 bg-[#101114]/85 px-2.5 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] backdrop-blur-sm">
                  {project.aspectRatio}
                </span>
                <span className="rounded-full border border-white/25 bg-[#FFFFFF] px-2.5 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-semibold uppercase tracking-[0.14em] text-[#101114] opacity-0 transition-all duration-300 group-hover:opacity-100">
                  PLAY
                </span>
              </div>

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
                sizes="(max-width: 640px) 210px, 280px"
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
          <div className="pointer-events-none relative z-10 mt-auto p-4 sm:p-5">
            <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.15em] text-[#A1A1AA]">
              {project.category}
            </p>
            <h3 className="mt-1 line-clamp-2 font-[family-name:var(--font-montserrat)] text-sm font-bold leading-snug text-[#FFFFFF] sm:text-lg">
              {project.title}
            </h3>

            <div className="pointer-events-auto mt-3 flex items-center justify-between gap-2 border-t border-white/15 pt-2.5 sm:pt-3">
              {hasVideo ? (
                <button
                  type="button"
                  tabIndex={duplicateCopy ? -1 : 0}
                  data-cursor="play"
                  onClick={() => {
                    if (didTouchDragRef.current) return;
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
      className="relative overflow-x-clip border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/20 pb-8 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                SELECTED WORK
              </span>
              <BlurRevealText
                as="h2"
                text="MY RECENT PROJECTS"
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-5xl"
              />
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="blur">
              <p className="mt-3 max-w-2xl text-base text-[#D4D2CE]">
                I specialize in Reels, Business Ads, AI Videos &amp; cinematic
                storytelling. Hover or swipe to pause, then click any video to
                open full-screen playback.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="blur">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-3 border-b-2 border-[#EEEEE6]/35 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#D4D2CE]">
                <Film className="h-3.5 w-3.5 text-[#EEEEE6]" />
                <span className="text-[#EEEEE6]">
                  {connectedCount} Videos Connected
                </span>
                <span className="text-white/30">•</span>
                <span>{projectsData.length} Total</span>
              </div>

              <button
                type="button"
                aria-pressed={stripPaused}
                onClick={() => {
                  playSfx("click");
                  setStripPaused((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#09090B]/80 px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#EEEEE6] transition hover:border-[#EEEEE6] hover:bg-[#EEEEE6] hover:text-[#000000]"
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

      {/* Full-bleed Seamless 3D Film-Strip Showcase (Auto-scrolls on desktop/tablet/mobile + touch-swipe interactive) */}
      <div
        onMouseEnter={() => {
          hoverPausedRef.current = true;
        }}
        onMouseLeave={() => {
          hoverPausedRef.current = false;
        }}
        onFocusCapture={() => {
          hoverPausedRef.current = true;
        }}
        onBlurCapture={() => {
          hoverPausedRef.current = false;
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{ touchAction: "pan-y" }}
        className="perspective-stage filmstrip-stage relative mt-10 w-full overflow-x-clip py-6 select-none"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#000000] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#737373] to-transparent sm:w-20"
        />

        <div
          ref={trackRef}
          className="flex w-max items-start will-change-transform"
        >
          <div
            ref={primarySetRef}
            className="flex shrink-0 items-start gap-4 pr-4 sm:gap-6 sm:pr-6"
          >
            {renderStripCards(false)}
          </div>
          <div className="flex shrink-0 items-start gap-4 pr-4 sm:gap-6 sm:pr-6">
            {renderStripCards(true)}
          </div>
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
