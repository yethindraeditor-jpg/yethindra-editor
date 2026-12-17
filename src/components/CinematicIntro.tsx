"use client";

import { useEffect, useState } from "react";
import { Film, SkipForward } from "lucide-react";

const INTRO_STORAGE_KEY = "ye_cinematic_intro_seen_v1";

interface CinematicIntroProps {
  brandName: string;
  tagline: string;
}

export function CinematicIntro({ brandName, tagline }: CinematicIntroProps) {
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
    }, 1750);
    const doneTimer = setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
      } catch {
        // Ignore storage restriction
      }
      setVisible(false);
    }, 2250);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  const handleSkip = () => {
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
      aria-label="Cinematic studio opening"
      className={`fixed inset-0 z-[75] flex flex-col items-center justify-center bg-[#250D16] px-6 text-center transition-opacity duration-500 ease-out ${
        fadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="film-grain pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(183,131,143,0.16),transparent_62%)]"
      />

      <div className="relative z-10 flex max-w-2xl flex-col items-center">
        <div className="animate-hero-enter flex h-12 w-12 items-center justify-center rounded-full border border-[#B7838F]/50 bg-[#32131E] text-[#D6A6B0]">
          <Film className="h-5 w-5" />
        </div>

        <p
          style={{ animationDelay: "120ms" }}
          className="animate-hero-enter mt-6 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.32em] text-[#B7838F]"
        >
          STUDIO REEL PRESENTATION
        </p>

        <h2
          style={{ animationDelay: "220ms" }}
          className="animate-hero-enter mt-4 font-[family-name:var(--font-montserrat)] text-3xl font-extrabold uppercase tracking-[0.08em] text-[#F4EEE7] sm:text-5xl"
        >
          {brandName}
        </h2>

        <div
          style={{ animationDelay: "320ms" }}
          className="animate-hero-enter mt-5 h-px w-20 bg-[#B7838F]/60"
        />

        <p
          style={{ animationDelay: "400ms" }}
          className="animate-hero-enter mt-5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.22em] text-[#C9B9B0] sm:text-sm"
        >
          {tagline}
        </p>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-10 inline-flex items-center gap-2 rounded-full border border-[#B7838F]/45 bg-[#32131E] px-5 py-2.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#F4EEE7] transition hover:border-[#D6A6B0] hover:bg-[#461827]"
        >
          <span>Skip Intro</span>
          <SkipForward className="h-3.5 w-3.5 text-[#D6A6B0]" />
        </button>
      </div>
    </div>
  );
}
