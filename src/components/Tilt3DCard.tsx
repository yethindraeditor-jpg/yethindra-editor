"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}

export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 7,
  glare = true,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [interactive, setInteractive] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hasTouch = navigator.maxTouchPoints > 0;
    if (finePointer && !reducedMotion && !hasTouch) {
      const id = requestAnimationFrame(() => setInteractive(true));
      return () => cancelAnimationFrame(id);
    }
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);

    cardRef.current.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(
      2
    )}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 6px)`;
    if (glare) {
      cardRef.current.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
      cardRef.current.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
    }
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "";
    cardRef.current.style.setProperty("--glare-x", "50%");
    cardRef.current.style.setProperty("--glare-y", "50%");
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        glare
          ? ({
              "--glare-x": "50%",
              "--glare-y": "50%",
              transformStyle: "preserve-3d",
            } as React.CSSProperties)
          : { transformStyle: "preserve-3d" }
      }
      className={`relative transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
      {glare && interactive && (
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(420px circle at var(--glare-x) var(--glare-y), rgba(255,255,255,0.065), transparent 60%)",
          }}
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}
    </div>
  );
}
