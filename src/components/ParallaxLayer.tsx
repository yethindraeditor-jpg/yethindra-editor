"use client";

import { useEffect, useRef } from "react";

interface ParallaxLayerProps {
  children: React.ReactNode;
  className?: string;
  /** Subtle vertical parallax multiplier (e.g. 0.08 to 0.16). Positive moves slower than scroll. */
  speed?: number;
  /** Maximum pixel shift in either direction to keep framing disciplined. */
  maxOffset?: number;
}

export function ParallaxLayer({
  children,
  className = "",
  speed = 0.1,
  maxOffset = 48,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 900;
      // Skip transform work when element is far off-screen
      if (rect.bottom < -200 || rect.top > viewportH + 200) {
        return;
      }

      const centerDelta = rect.top + rect.height / 2 - viewportH / 2;
      const rawOffset = -centerDelta * speed;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));
      el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      el.style.transform = "";
    };
  }, [speed, maxOffset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
