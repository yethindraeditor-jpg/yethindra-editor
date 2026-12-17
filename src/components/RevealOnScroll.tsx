"use client";

import { useEffect, useRef, useState } from "react";

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "fade" | "depth";
}

export function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  variant = "depth",
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const rect = el.getBoundingClientRect();

    if (prefersReduced || rect.top < window.innerHeight + 80) {
      const frame = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.03, rootMargin: "0px 0px 32px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenClass =
    variant === "fade"
      ? "opacity-0"
      : variant === "up"
        ? "opacity-0 translate-y-5"
        : "opacity-0 [transform:perspective(1000px)_translate3d(0,22px,-28px)_rotateX(5deg)]";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${
        isVisible
          ? "opacity-100 [transform:perspective(1000px)_translate3d(0,0,0)_rotateX(0deg)]"
          : `${hiddenClass} will-change-transform`
      } ${className}`}
    >
      {children}
    </div>
  );
}
