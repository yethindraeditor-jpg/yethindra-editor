"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Film, Play, Sparkles, VideoOff } from "lucide-react";
import {
  projectCategories,
  projectsData,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { hasPlayableVideoSource, resolveVideoSource } from "@/lib/video";
import { RevealOnScroll } from "./RevealOnScroll";
import { VideoModal } from "./VideoModal";

interface ProjectsSectionProps {
  onSelectCategoryForInquiry?: (category: string) => void;
}

type GalleryFilter = "ALL" | "FEATURED" | ProjectCategory;

export function ProjectsSection({
  onSelectCategoryForInquiry,
}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<GalleryFilter>("ALL");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );

  const connectedCount = useMemo(
    () =>
      projectsData.filter((p) =>
        hasPlayableVideoSource(p.googleDriveUrl, p.videoUrl)
      ).length,
    []
  );

  const featuredCount = useMemo(
    () => projectsData.filter((p) => p.featured).length,
    []
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const category of projectCategories) {
      counts[category] = projectsData.filter(
        (p) => p.category === category
      ).length;
    }
    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "ALL") {
      return projectsData;
    }
    if (activeCategory === "FEATURED") {
      return projectsData.filter((p) => p.featured);
    }
    return projectsData.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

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

  return (
    <section
      id="projects"
      className="relative border-t border-white/10 bg-[#0a0a0e] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <RevealOnScroll className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
              PORTFOLIO GALLERY
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Selected Edits &amp; Visual Work
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              Browse edits by category and watch directly on-site. Powered by
              Google Drive embeds, YouTube, and MP4 playback.
            </p>
          </div>

          <div className="inline-flex items-center gap-3 self-start rounded-full border border-white/10 bg-[#111116] px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-zinc-300">
            <Film className="h-3.5 w-3.5 text-[#d4a853]" />
            <span>{connectedCount} Videos Connected</span>
            <span className="text-zinc-600">•</span>
            <span>{projectCategories.length} Categories</span>
          </div>
        </RevealOnScroll>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Video portfolio categories"
          className="mt-10 flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "ALL"}
            onClick={() => setActiveCategory("ALL")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
              activeCategory === "ALL"
                ? "bg-[#d4a853] text-[#060608] shadow-[0_0_24px_rgba(212,168,83,0.25)]"
                : "border border-white/15 bg-[#111116] text-zinc-300 hover:border-[#d4a853]/50 hover:text-white"
            }`}
          >
            <span>All Projects</span>
            <span className="opacity-75">({projectsData.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "FEATURED"}
            onClick={() => setActiveCategory("FEATURED")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
              activeCategory === "FEATURED"
                ? "bg-[#d4a853] text-[#060608] shadow-[0_0_24px_rgba(212,168,83,0.25)]"
                : "border border-white/15 bg-[#111116] text-zinc-300 hover:border-[#d4a853]/50 hover:text-white"
            }`}
          >
            <span>Featured</span>
            <span className="opacity-75">({featuredCount})</span>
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
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-[family-name:var(--font-jetbrains-mono)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
                  isActive
                    ? "bg-[#d4a853] text-[#060608] shadow-[0_0_24px_rgba(212,168,83,0.25)]"
                    : "border border-white/15 bg-[#111116] text-zinc-300 hover:border-[#d4a853]/50 hover:text-white"
                }`}
              >
                <span>{category}</span>
                <span className="opacity-75">
                  ({categoryCounts[category] ?? 0})
                </span>
              </button>
            );
          })}
        </div>

        {/* Projects Grid — displays every project in the selected filter without hidden pagination or opacity-0 observer traps */}
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

            return (
              <article
                key={`${activeCategory}-${project.id}`}
                style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
                className="animate-card-enter group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111116] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#d4a853]/55 hover:shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
              >
                {/* Thumbnail Stage */}
                {hasVideo ? (
                  <button
                    type="button"
                    onClick={() => setSelectedProjectId(project.id)}
                    aria-label={`Play ${project.title}`}
                    className="relative aspect-video w-full overflow-hidden bg-black text-left focus:outline-none"
                  >
                    <Image
                      src={project.thumbnailUrl}
                      alt={project.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-black/25 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-75" />

                    <span className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 border-l border-t border-[#f2cf84]/0 transition-all duration-300 group-hover:border-[#f2cf84]/80" />
                    <span className="pointer-events-none absolute right-3 top-3 h-3.5 w-3.5 border-r border-t border-[#f2cf84]/0 transition-all duration-300 group-hover:border-[#f2cf84]/80" />

                    <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] text-[#f2cf84] backdrop-blur-md">
                          {project.aspectRatio}
                        </span>
                        {project.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#d4a853]/40 bg-[#d4a853]/15 px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.1em] text-[#f2cf84] backdrop-blur-md">
                            <Sparkles className="h-2.5 w-2.5" />
                            Featured
                          </span>
                        )}
                      </div>

                      <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] text-zinc-200 backdrop-blur-md">
                        {project.duration}
                      </span>
                    </div>

                    {/* Real Play Button only when video source exists */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#f2cf84]/65 bg-black/70 text-[#f2cf84] backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-[#d4a853] group-hover:text-[#060608]">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </div>
                  </button>
                ) : (
                  /* No fake play button when video source is missing */
                  <div className="relative aspect-video w-full overflow-hidden bg-[#08080c]">
                    <Image
                      src={project.thumbnailUrl}
                      alt={project.title}
                      fill
                      className="object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090d] via-black/45 to-black/30" />

                    <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                      <span className="rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] text-zinc-300 backdrop-blur-md">
                        {project.aspectRatio}
                      </span>
                      <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.1em] text-amber-200 backdrop-blur-md">
                        {isPrivateWedding ? "Private Footage" : "Unavailable"}
                      </span>
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-black/70 text-zinc-400">
                        <VideoOff className="h-5 w-5" />
                      </span>
                      <span className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                        {isPrivateWedding
                          ? "Private — Available on Request"
                          : "Video Unavailable"}
                      </span>
                    </div>
                  </div>
                )}

                {/* Card Details */}
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.16em] text-[#d4a853]">
                      {project.category}
                    </p>
                    <h3 className="mt-2 font-[family-name:var(--font-syne)] text-lg font-bold text-white transition-colors group-hover:text-[#f2cf84]">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {project.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    {hasVideo ? (
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(project.id)}
                        className="inline-flex items-center gap-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.14em] text-[#f2cf84] transition hover:underline"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        Watch Video
                      </button>
                    ) : (
                      <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] text-zinc-500">
                        {isPrivateWedding
                          ? "Private Client Footage"
                          : "Video Unavailable"}
                      </span>
                    )}

                    <Link
                      href={`/projects/${project.id}`}
                      className="inline-flex items-center gap-1 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.12em] text-zinc-400 transition hover:text-white"
                    >
                      Details
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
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
