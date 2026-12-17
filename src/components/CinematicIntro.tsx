"use client";

import { useEffect, useState } from "react";
import { Film, SkipForward } from "lucide-react";
import { useStudioAudio } from "./AudioSystem";
import { Scene3DBackdrop } from "./Scene3DBackdrop";

const INTRO_STORAGE_KEY = "ye_cinematic_3d_intro_seen_v1";

interface CinematicIntroProps {
  brandName: string;
  tagline: string;
}

export function CinematicIntro({ brandName, tagline }: CinematicIntroProps) {
  const { playSfx } = useStudioAudio();
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
        return;
      }
    } catch {
      return;
    }

    const startTimer = setTimeout(() => setVisible(true), 0);
    const fadeTimer = setTimeout(() => {
      setFadingOut(true);
    }, 1850);
    const doneTimer = setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch {
        // Ignore storage restriction
      }
      setVisible(false);
    }, 2350);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const handleSkip = () => {
    playSfx("whoosh");
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // Ignore storage restriction
    }
    setFadingOut(true);
    setTimeout(() => setVisible(false), 260);
  };

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cinematic 3D studio opening"
      className={`reference-canvas fixed inset-0 z-[75] flex flex-col items-center justify-center overflow-hidden px-6 text-center transition-[opacity,transform] duration-500 ease-out ${
        fadingOut
          ? "pointer-events-none scale-105 opacity-0"
          : "scale-100 opacity-100"
      }`}
    >
      <div className="pointer-events-none absolute inset-0">
        <Scene3DBackdrop density={54} />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_60%)]"
        />
        <div className="film-grain absolute inset-0 opacity-50" />
      </div>

      <div className="perspective-stage relative z-10 flex max-w-3xl flex-col items-center">
        <div className="animate-hero-enter flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-[#181A20] text-[#FFFFFF] shadow-[0_0_40px_rgba(255,255,255,0.12)]">
          <Film className="h-5 w-5" />
        </div>

        <p
          style={{ animationDelay: "120ms" }}
          className="animate-hero-enter mt-6 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.34em] text-[#A1A1AA]"
        >
          PRODUCTION STUDIO PRESENTATION
        </p>

        <h2
          style={{ animationDelay: "210ms" }}
          className="animate-blur-reveal mt-4 font-[family-name:var(--font-editorial)] text-3xl font-normal uppercase tracking-[0.08em] text-[#EEEEE6] sm:text-5xl lg:text-6xl"
        >
          {brandName}
        </h2>

        <div
          style={{ animationDelay: "340ms" }}
          className="animate-blur-reveal mt-6 h-[2px] w-28 bg-[#FFFFFF]/80"
        />

        <p
          style={{ animationDelay: "420ms" }}
          className="animate-blur-reveal mt-5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.22em] text-[#C7C5C2] sm:text-sm"
        >
          {tagline}
        </p>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#181A20] px-5 py-2.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFFFFF] transition hover:border-white/50 hover:bg-[#22252D]"
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5 text-[#A1A1AA]" />
        </button>
      </div>
    </div>
  );
}
