"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Film, Play, VideoOff } from "lucide-react";
import {
  projectCategories,
  projectsData as defaultProjectsData,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { hasPlayableVideoSource, resolveVideoSource } from "@/lib/video";
import { RevealOnScroll } from "./RevealOnScroll";
import { VideoModal } from "./VideoModal";

interface ProjectsSectionProps {
  projects?: ProjectItem[];
  onSelectCategoryForInquiry?: (category: string) => void;
}

type GalleryFilter = "ALL" | "FEATURED" | ProjectCategory;

export function ProjectsSection({
  projects,
  onSelectCategoryForInquiry,
}: ProjectsSectionProps) {
  const projectsData = projects ?? defaultProjectsData;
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

  const featuredCount = useMemo(
    () => projectsData.filter((p) => p.featured).length,
    [projectsData]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const category of projectCategories) {
      counts[category] = projectsData.filter(
        (p) => p.category === category
      ).length;
    }
    return counts;
  }, [projectsData]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "ALL") {
      return projectsData;
    }
    if (activeCategory === "FEATURED") {
      return projectsData.filter((p) => p.featured);
    }
    return projectsData.filter((p) => p.category === activeCategory);
  }, [activeCategory, projectsData]);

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
      className="relative border-t border-white/[0.08] bg-[#121216] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
          <div>
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
                <span className="h-px w-6 bg-[#477BFF]" />
                PORTFOLIO GALLERY
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Selected Edits &amp; Visual Work
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90}>
              <p className="mt-3 max-w-2xl text-base text-[#A1A1AA]">
                Browse edits by category and watch directly on-site across
                widescreen 16:9 and vertical 9:16 formats.
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll delayMs={120}>
            <div className="inline-flex items-center gap-3 self-start border-b border-white/15 pb-2 text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
              <Film className="h-3.5 w-3.5 text-[#477BFF]" />
              <span className="text-white">{connectedCount} Videos Connected</span>
              <span className="text-white/20">•</span>
              <span>{projectCategories.length} Categories</span>
            </div>
          </RevealOnScroll>
        </div>

        {/* Minimal Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Video portfolio categories"
          className="mt-8 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "ALL"}
            onClick={() => setActiveCategory("ALL")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-all duration-200 ${
              activeCategory === "ALL"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#080808] text-[#A1A1AA] hover:border-[#477BFF]/55 hover:text-white"
            }`}
          >
            <span>All Projects</span>
            <span className="opacity-70">({projectsData.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "FEATURED"}
            onClick={() => setActiveCategory("FEATURED")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-all duration-200 ${
              activeCategory === "FEATURED"
                ? "bg-[#477BFF] text-white"
                : "border border-white/10 bg-[#080808] text-[#A1A1AA] hover:border-[#477BFF]/55 hover:text-white"
            }`}
          >
            <span>Featured</span>
            <span className="opacity-70">({featuredCount})</span>
          </button>

          {projectCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-all duration-200 ${
                  isActive
                    ? "bg-[#477BFF] text-white"
                    : "border border-white/10 bg-[#080808] text-[#A1A1AA] hover:border-[#477BFF]/55 hover:text-white"
                }`}
              >
                <span>{category}</span>
                <span className="opacity-70">
                  ({categoryCounts[category] ?? 0})
                </span>
              </button>
            );
          })}
        </div>

        {/* Large 2-Column Cinema Showcase Grid */}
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
                className={`h-full ${isLeadSpan ? "lg:col-span-2" : ""}`}
              >
                <article className="animate-card-enter group flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-[#080808] transition-colors duration-300 hover:border-[#477BFF]/55">
                  {/* Large Video Preview Stage */}
                  {hasVideo ? (
                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(project.id)}
                      aria-label={`Play ${project.title}`}
                      className={`relative w-full overflow-hidden bg-black text-left focus:outline-none ${
                        isLeadSpan ? "aspect-video lg:aspect-[21/9]" : "aspect-video"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080808]/85 via-black/20 to-transparent transition-opacity duration-300 group-hover:opacity-75" />

                      {/* Clean centered play trigger */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-[#080808]/80 text-white backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:border-[#477BFF] group-hover:bg-[#477BFF]">
                          <Play className="ml-0.5 h-6 w-6 fill-current" />
                        </span>
                      </div>

                      <div className="absolute bottom-4 left-4 flex items-center gap-2">
                        <span className="rounded bg-[#080808]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5C7CE]">
                          {project.aspectRatio}
                        </span>
                        {project.duration &&
                          project.duration.toLowerCase() !== "google drive" && (
                            <span className="rounded bg-[#080808]/85 px-2.5 py-1 text-[10px] font-medium text-[#A1A1AA]">
                              {project.duration}
                            </span>
                          )}
                      </div>
                    </button>
                  ) : (
                    /* No fake play button when video source is private/unavailable */
                    <div className="relative aspect-video w-full overflow-hidden bg-[#080808]">
                      <Image
                        src={project.thumbnailUrl}
                        alt={project.title}
                        fill
                        className="animate-image-reveal object-cover opacity-25 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-black/50 to-black/35" />

                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-4 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-[#121216] text-[#A1A1AA]">
                          <VideoOff className="h-5 w-5" />
                        </span>
                        <span className="text-xs font-medium uppercase tracking-[0.14em] text-[#C5C7CE]">
                          {isPrivateWedding
                            ? "Private — Available on Request"
                            : "Video Unavailable"}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Editorial Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#477BFF]">
                          {project.category}
                        </p>
                        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
                          {project.aspectRatio}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-[family-name:var(--font-space-grotesk)] text-xl font-bold text-white transition-colors duration-200 group-hover:text-[#477BFF] sm:text-2xl">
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
                          onClick={() => setSelectedProjectId(project.id)}
                          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:text-[#477BFF]"
                        >
                          <Play className="h-3.5 w-3.5 fill-current text-[#477BFF]" />
                          Watch Video
                        </button>
                      ) : (
                        <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
                          {isPrivateWedding
                            ? "Private Client Footage"
                            : "Video Unavailable"}
                        </span>
                      )}

                      <Link
                        href={`/projects/${project.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:text-white"
                      >
                        Details
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#477BFF]" />
                      </Link>
                    </div>
                  </div>
                </article>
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
