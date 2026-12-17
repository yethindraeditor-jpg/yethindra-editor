"use client";

import { useEffect, useRef, useState } from "react";

type CursorMode = "default" | "play" | "view" | "interactive";

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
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
    let trailX = targetX;
    let trailY = targetY;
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
        magEl.style.transform = `perspective(700px) translate3d(${relX.toFixed(
          1
        )}px, ${relY.toFixed(1)}px, 6px)`;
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
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      trailX += (targetX - trailX) * 0.1;
      trailY += (targetY - trailY) * 0.1;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(
          1
        )}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (trailRef.current) {
        trailRef.current.style.transform = `translate3d(${trailX.toFixed(
          1
        )}px, ${trailY.toFixed(1)}px, 0) translate(-50%, -50%)`;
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
    ? "h-16 w-16 border-[#FFFFFF] bg-[#181A20]/85 backdrop-blur-sm"
    : mode === "interactive"
      ? "h-11 w-11 border-white/80 bg-white/10"
      : "h-8 w-8 border-white/45 bg-transparent";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[90] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Subtle minimal outer trail */}
      <div
        ref={trailRef}
        className="fixed left-0 top-0 h-12 w-12 rounded-full border border-white/12 transition-opacity duration-200"
      />
      {/* Main follower ring */}
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border shadow-[0_0_24px_rgba(255,255,255,0.16)] transition-[width,height,background-color,border-color] duration-200 ease-out ${ringSize}`}
      >
        {isTagged && (
          <span className="font-[family-name:var(--font-space-grotesk)] text-[9px] font-semibold uppercase tracking-[0.16em] text-[#FFFFFF]">
            {mode === "play" ? "PLAY" : "VIEW"}
          </span>
        )}
      </div>
      {/* Small central dot */}
      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#FFFFFF] transition-opacity duration-150 ${
          isTagged ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
