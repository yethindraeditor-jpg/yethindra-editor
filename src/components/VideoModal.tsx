"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Sparkles,
  X,
} from "lucide-react";
import type { ProjectItem } from "@/data/portfolio";
import { VideoPlayerStage } from "./VideoPlayerStage";

interface VideoModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onBookSimilar: (project: ProjectItem) => void;
}

const emptySubscribe = () => () => {};

export function VideoModal({
  project,
  onClose,
  onPrev,
  onNext,
  onBookSimilar,
}: VideoModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (!project) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKey);
    };
  }, [project, onClose, onPrev, onNext]);

  if (!isClient || !project) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Full-screen player: ${project.title}`}
      className="animate-page-enter fixed inset-0 z-[80] flex h-[100svh] w-screen flex-col justify-between bg-[#08090B] text-[#FFFFFF]"
    >
      {/* Top Full-Screen Theater Header */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-[#101114]/95 px-4 py-3 sm:px-6">
        <div className="min-w-0 pr-2">
          <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA] sm:text-[11px]">
            {project.category} • {project.aspectRatio}
          </p>
          <h3 className="truncate font-[family-name:var(--font-montserrat)] text-sm font-bold text-[#FFFFFF] sm:text-lg">
            {project.title}
          </h3>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/projects/${project.id}`}
            onClick={onClose}
            className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#181A20] px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF] sm:inline-flex"
          >
            Project Page
            <ExternalLink className="h-3 w-3" />
          </Link>

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#181A20] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#181A20] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close full-screen video player"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/30 bg-[#FFFFFF] px-3.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#101114] transition hover:bg-[#E4E4E7]"
          >
            <X className="h-4 w-4" />
            <span className="hidden sm:inline">Close</span>
          </button>
        </div>
      </header>

      {/* Centered Full-Screen Player Stage (Preserves 9:16 & 16:9 Aspect Ratios) */}
      <div className="flex min-h-0 flex-1 flex-col">
        <VideoPlayerStage
          title={project.title}
          thumbnailUrl={project.thumbnailUrl}
          googleDriveUrl={project.googleDriveUrl}
          videoUrl={project.videoUrl}
          aspectRatio={project.aspectRatio}
          autoPlay
          compactControls
          theaterMode
          onBackdropClick={onClose}
          missingTitle={
            project.category === "WEDDING FILMS" ||
            project.category === "WEDDING TEASERS"
              ? "Private Wedding Footage"
              : "Video Unavailable"
          }
          missingMessage={
            project.category === "WEDDING FILMS" ||
            project.category === "WEDDING TEASERS"
              ? "Wedding films and teasers are kept private out of respect for client privacy. Reach out via WhatsApp or email to request a private viewing link."
              : "This video is currently unavailable for embedded playback."
          }
        />
      </div>

      {/* Compact Footer Strip */}
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#101114] px-4 py-3 sm:px-6">
        <p className="line-clamp-1 max-w-2xl text-xs text-[#A1A1AA] sm:text-sm">
          {project.description}
        </p>

        <button
          type="button"
          onClick={() => onBookSimilar(project)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-[#181A20] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#101114]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Request Similar Edit
        </button>
      </footer>
    </div>,
    document.body
  );
}
