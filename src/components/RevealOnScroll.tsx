"use client";

import { useEffect, useRef, useState } from "react";

interface RevealOnScrollProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "up" | "fade" | "depth" | "blur";
}

export function RevealOnScroll({
  children,
  className = "",
  delayMs = 0,
  variant = "blur",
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
        ? "opacity-0 translate-y-4"
        : variant === "blur"
          ? "opacity-0 translate-y-3 blur-[6px]"
          : "opacity-0 [transform:perspective(1000px)_translate3d(0,22px,-28px)_rotateX(5deg)]";

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[opacity,transform,filter] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:blur-0 motion-reduce:transition-none ${
        isVisible
          ? "opacity-100 blur-0 translate-y-0 [transform:none]"
          : `${hiddenClass} will-change-transform`
      } ${className}`}
    >
      {children}
    </div>
  );
}
