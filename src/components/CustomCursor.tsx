"use client";

import { useEffect, useRef, useState } from "react";

type CursorMode = "default" | "play" | "view" | "interactive";

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");

  useEffect(() => {
    if (typeof window === "undefined") return;

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hasTouch = navigator.maxTouchPoints > 0;

    if (!finePointer || reducedMotion || hasTouch) {
      return;
    }

    const startId = requestAnimationFrame(() => setEnabled(true));
    document.body.classList.add("has-custom-cursor");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let rafId = 0;

    let activeMagneticEl: HTMLElement | null = null;

    const updateMode = (el: EventTarget | null) => {
      if (!(el instanceof Element)) {
        setMode("default");
        return;
      }
      if (el.closest("[data-cursor='play']")) {
        setMode("play");
      } else if (el.closest("[data-cursor='view']")) {
        setMode("view");
      } else if (
        el.closest("a, button, input, textarea, select, [role='button']")
      ) {
        setMode("interactive");
      } else {
        setMode("default");
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }

      updateMode(e.target);

      // Subtle magnetic shift on opt-in buttons
      const magEl =
        e.target instanceof Element
          ? (e.target.closest("[data-magnetic]") as HTMLElement | null)
          : null;

      if (activeMagneticEl && activeMagneticEl !== magEl) {
        activeMagneticEl.style.transform = "";
        activeMagneticEl = null;
      }

      if (magEl) {
        activeMagneticEl = magEl;
        const rect = magEl.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const relY = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        magEl.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      }
    };

    const onMouseLeave = () => {
      setVisible(false);
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = "";
        activeMagneticEl = null;
      }
    };

    const animateRing = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(animateRing);
    };

    rafId = requestAnimationFrame(animateRing);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(startId);
      cancelAnimationFrame(rafId);
      document.body.classList.remove("has-custom-cursor");
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = "";
      }
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  const isTagged = mode === "play" || mode === "view";
  const ringSize = isTagged
    ? "h-14 w-14 border-[#D6A6B0] bg-[#B7838F]/25"
    : mode === "interactive"
      ? "h-10 w-10 border-[#D6A6B0]/85 bg-[#B7838F]/10"
      : "h-7 w-7 border-[#B7838F]/60 bg-transparent";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border shadow-[0_0_24px_rgba(183,131,143,0.32)] transition-[width,height,background-color,border-color] duration-200 ease-out ${ringSize}`}
      >
        {isTagged && (
          <span className="font-[family-name:var(--font-space-grotesk)] text-[9px] font-semibold uppercase tracking-[0.16em] text-[#F4EEE7]">
            {mode === "play" ? "PLAY" : "VIEW"}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#D6A6B0] transition-opacity duration-150 ${
          isTagged ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
