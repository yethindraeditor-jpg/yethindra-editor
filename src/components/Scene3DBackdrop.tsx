"use client";

import { useEffect, useRef } from "react";

interface Scene3DBackdropProps {
  className?: string;
  density?: number;
}

interface DepthNode {
  x: number;
  y: number;
  z: number;
  vz: number;
  size: number;
  isPlane: boolean;
  tilt: number;
}

export function Scene3DBackdrop({
  className = "",
  density = 46,
}: Scene3DBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let isVisible = true;
    let targetCamX = 0;
    let targetCamY = 0;
    let camX = 0;
    let camY = 0;

    const nodes: DepthNode[] = Array.from({ length: density }, (_, idx) => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 950,
      z: Math.random() * 1100 + 80,
      vz: 0.25 + (idx % 5) * 0.08,
      size: idx % 7 === 0 ? 18 + (idx % 3) * 8 : 1.3 + (idx % 3) * 0.55,
      isPlane: idx % 7 === 0,
      tilt: (idx % 2 === 0 ? 1 : -1) * (0.12 + (idx % 4) * 0.06),
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (reducedMotion) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 90;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 55;
      targetCamX = nx;
      targetCamY = ny;
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const focal = 460;
      const cx = width / 2;
      const cy = height / 2;

      camX += (targetCamX - camX) * 0.05;
      camY += (targetCamY - camY) * 0.05;

      for (const node of nodes) {
        if (!reducedMotion) {
          node.z -= node.vz;
          if (node.z < 75) {
            node.z = 1180;
            node.x = (Math.random() - 0.5) * 1600;
            node.y = (Math.random() - 0.5) * 950;
          }
        }

        const scale = focal / (focal + node.z);
        const sx = cx + (node.x - camX * (1200 / node.z)) * scale;
        const sy = cy + (node.y - camY * (1200 / node.z)) * scale;

        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) {
          continue;
        }

        const depthAlpha = Math.max(0.03, Math.min(0.45, (1 - node.z / 1200) * 0.48));

        if (node.isPlane) {
          const w = node.size * scale * 2.4;
          const h = node.size * scale * 1.45;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(node.tilt + camX * 0.0008);
          ctx.strokeStyle = `rgba(255, 255, 255, ${depthAlpha * 0.36})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(-w / 2, -h / 2, w, h);
          ctx.restore();
        } else {
          const radius = Math.max(0.6, node.size * scale * 1.5);
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${depthAlpha})`;
          ctx.fill();
        }
      }
    };

    const tick = () => {
      if (isVisible) {
        drawFrame();
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0 }
    );

    resize();
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    drawFrame();
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
