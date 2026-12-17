"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Film, Play, VideoOff } from "lucide-react";
import {
  projectsData as defaultProjectsData,
  type ProjectItem,
} from "@/data/portfolio";
import { hasPlayableVideoSource, resolveVideoSource } from "@/lib/video";
import { useStudioAudio } from "./AudioSystem";
import { RevealOnScroll } from "./RevealOnScroll";
import { Tilt3DCard } from "./Tilt3DCard";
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

  const hasOddFeatureSpan =
    filteredProjects.length > 1 && filteredProjects.length % 2 === 1;

  return (
    <section
      id="projects"
      className="relative overflow-hidden border-t border-white/[0.08] bg-[#101114] py-24 sm:py-32"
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
                Explore edits by category in a responsive cinema grid across
                widescreen 16:9 and vertical 9:16 formats.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120} variant="depth">
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
              <Film className="h-3.5 w-3.5 text-[#FFFFFF]" />
              <span className="text-[#FFFFFF]">
                {connectedCount} Videos Connected
              </span>
              <span className="text-white/25">•</span>
              <span>{projectsData.length} Total Projects</span>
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

        {/* Responsive 3D Video Grid (No horizontal scrolling strip) */}
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {filteredProjects.map((project, idx) => {
            const resolved = resolveVideoSource(
              project.googleDriveUrl,
              project.videoUrl
            );
            const hasVideo =
              resolved.kind !== "empty" && resolved.kind !== "error";

            const isPrivateWedding =
              project.category === "WEDDING FILMS" ||
              project.category === "WEDDING TEASERS";

            const isLeadSpan = hasOddFeatureSpan && idx === 0;

            return (
              <RevealOnScroll
                key={`${activeCategory}-${project.id}`}
                delayMs={(idx % 2) * 80}
                variant="depth"
                className={`h-full ${isLeadSpan ? "lg:col-span-2" : ""}`}
              >
                <Tilt3DCard maxTilt={5} className="group h-full rounded-2xl">
                  <article
                    data-cursor={hasVideo ? "play" : "view"}
                    className="animate-card-enter flex h-full flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#181A20] shadow-[0_20px_50px_rgba(0,0,0,0.45)] transition-colors duration-300 group-hover:border-white/35"
                  >
                    {/* Video Preview Stage */}
                    {hasVideo ? (
                      <button
                        type="button"
                        data-cursor="play"
                        onClick={() => {
                          playSfx("play");
                          setSelectedProjectId(project.id);
                        }}
                        aria-label={`Play ${project.title}`}
                        className={`relative w-full overflow-hidden bg-[#101114] text-left focus:outline-none ${
                          isLeadSpan
                            ? "aspect-video lg:aspect-[21/9]"
                            : "aspect-video"
                        }`}
                      >
                        <Image
                          src={project.thumbnailUrl}
                          alt={project.title}
                          fill
                          sizes={
                            isLeadSpan
                              ? "(max-width: 1024px) 100vw, 1280px"
                              : "(max-width: 1024px) 100vw, 620px"
                          }
                          className="animate-image-reveal object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101114]/85 via-[#101114]/25 to-transparent transition-opacity duration-300 group-hover:opacity-75" />

                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/35 bg-[#101114]/85 text-[#FFFFFF] backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:border-[#FFFFFF] group-hover:bg-[#FFFFFF] group-hover:text-[#101114]">
                            <Play className="ml-0.5 h-6 w-6 fill-current" />
                          </span>
                        </div>

                        <div className="absolute bottom-4 left-4 flex items-center gap-2">
                          <span className="rounded bg-[#101114]/90 px-2.5 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
                            {project.aspectRatio}
                          </span>
                          {project.duration &&
                            project.duration.toLowerCase() !== "google drive" && (
                              <span className="rounded bg-[#101114]/90 px-2.5 py-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium text-[#A1A1AA]">
                                {project.duration}
                              </span>
                            )}
                        </div>
                      </button>
                    ) : (
                      /* Private or unavailable video — NO fake play button */
                      <div className="relative aspect-video w-full overflow-hidden bg-[#101114]">
                        <Image
                          src={project.thumbnailUrl}
                          alt={project.title}
                          fill
                          className="animate-image-reveal object-cover opacity-20 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101114] via-[#101114]/55 to-[#101114]/35" />

                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-4 text-center">
                          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#181A20] text-[#A1A1AA]">
                            <VideoOff className="h-5 w-5" />
                          </span>
                          <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
                            {isPrivateWedding
                              ? "Private — Available on Request"
                              : "Video Unavailable"}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Editorial Card Body */}
                    <div
                      data-cursor="view"
                      className="flex flex-1 flex-col justify-between p-6 sm:p-7"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
                            {project.category}
                          </p>
                          <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
                            {project.aspectRatio}
                          </span>
                        </div>

                        <h3 className="mt-2.5 font-[family-name:var(--font-montserrat)] text-xl font-bold text-[#FFFFFF] sm:text-2xl">
                          {project.title}
                        </h3>

                        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                          {project.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                        {hasVideo ? (
                          <button
                            type="button"
                            data-cursor="play"
                            onClick={() => {
                              playSfx("play");
                              setSelectedProjectId(project.id);
                            }}
                            className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition hover:text-[#A1A1AA]"
                          >
                            <Play className="h-3.5 w-3.5 fill-current" />
                            Play Video
                          </button>
                        ) : (
                          <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
                            {isPrivateWedding
                              ? "Private Client Footage"
                              : "Video Unavailable"}
                          </span>
                        )}

                        <Link
                          href={`/projects/${project.id}`}
                          data-cursor="view"
                          onClick={() => playSfx("click")}
                          className="inline-flex items-center gap-1 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:text-[#FFFFFF]"
                        >
                          Details
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#FFFFFF]" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </Tilt3DCard>
              </RevealOnScroll>
            );
          })}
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
