"use client";

import { useEffect, useRef, useState } from "react";

interface BlurRevealTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  wordStaggerMs?: number;
  baseDelayMs?: number;
}

/**
 * Staggered blur-to-crisp text reveal matching the editorial reference transition.
 * Animates word-by-word to keep mobile line wrapping natural and zero text clipping.
 */
export function BlurRevealText({
  text,
  as: Tag = "h2",
  className = "",
  wordStaggerMs = 55,
  baseDelayMs = 0,
}: BlurRevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const rect = el.getBoundingClientRect();

    if (prefersReduced || rect.top < window.innerHeight + 60) {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px 24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Tag
      ref={ref as React.Ref<HTMLHeadingElement & HTMLParagraphElement & HTMLSpanElement>}
      className={className}
    >
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          style={{ transitionDelay: `${baseDelayMs + idx * wordStaggerMs}ms` }}
          className={`inline-block transition-[opacity,filter,transform] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:blur-0 motion-reduce:transition-none ${
            visible
              ? "translate-y-0 opacity-100 blur-0"
              : "translate-y-2 opacity-0 blur-[7px]"
          } ${idx < words.length - 1 ? "mr-[0.26em]" : ""}`}
        >
          {word}
        </span>
      ))}
    </Tag>
  );
}
