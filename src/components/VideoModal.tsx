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
      aria-label={project.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#250D16]/92 p-4 backdrop-blur-xl sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#B7838F]/25 bg-[#32131E] shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
          <div className="min-w-0 pr-2">
            <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#D6A6B0]">
              {project.category} • {project.aspectRatio}
            </p>
            <h3 className="truncate font-[family-name:var(--font-montserrat)] text-lg font-bold text-[#F4EEE7] sm:text-xl">
              {project.title}
            </h3>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/projects/${project.id}`}
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-[#250D16] px-3 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7] sm:inline-flex"
            >
              Project Page
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous project"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#250D16] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next project"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#250D16] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video modal"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#250D16] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="overflow-hidden rounded-xl border border-white/10">
            <VideoPlayerStage
              title={project.title}
              thumbnailUrl={project.thumbnailUrl}
              googleDriveUrl={project.googleDriveUrl}
              videoUrl={project.videoUrl}
              aspectRatio={project.aspectRatio}
              autoPlay
              compactControls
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

          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm leading-relaxed text-[#C9B9B0]">
                {project.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.deliverables.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/12 bg-[#250D16] px-3 py-1 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium text-[#C9B9B0]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookSimilar(project)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#B7838F] px-6 py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#250D16] transition hover:bg-[#D6A6B0]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Request Similar Edit
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
