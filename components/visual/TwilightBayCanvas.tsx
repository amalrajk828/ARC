"use client";

import React, { useEffect, useRef } from "react";

interface TwilightBayCanvasProps {
  variant?: "hero" | "closing";
  className?: string;
}

export default function TwilightBayCanvas({
  variant = "hero",
  className = "",
}: TwilightBayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    let pointerY = 0.45;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (tSec: number) => {
      if (!width || !height) return;
      const horizonY = variant === "hero" ? height * 0.62 : height * 0.56;
      const sunX = width * (variant === "hero" ? 0.5 : 0.32) + (pointerX - 0.5) * 28;
      const sunY = horizonY - 12 + (pointerY - 0.5) * 14;

      // Sky gradient (abyssal navy to twilight slate)
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#04121c");
      sky.addColorStop(0.58, "#071b29");
      sky.addColorStop(0.86, "#0d293d");
      sky.addColorStop(1, "#1c2832");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, horizonY + 2);

      // Warm twilight horizon glow
      const glow = ctx.createRadialGradient(
        sunX,
        sunY,
        8,
        sunX,
        sunY,
        Math.max(width * 0.42, 340)
      );
      glow.addColorStop(0, "rgba(255, 206, 138, 0.36)");
      glow.addColorStop(0.28, "rgba(255, 160, 92, 0.14)");
      glow.addColorStop(0.65, "rgba(56, 166, 255, 0.06)");
      glow.addColorStop(1, "rgba(4, 18, 28, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Distant coastline / headland silhouette
      ctx.fillStyle = "#061520";
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width * 0.18, horizonY - 18);
      ctx.lineTo(width * 0.36, horizonY - 7);
      ctx.lineTo(width * 0.64, horizonY - 4);
      ctx.lineTo(width * 0.82, horizonY - 22);
      ctx.lineTo(width, horizonY - 10);
      ctx.lineTo(width, horizonY + 2);
      ctx.lineTo(0, horizonY + 2);
      ctx.closePath();
      ctx.fill();

      // Sea base
      const sea = ctx.createLinearGradient(0, horizonY, 0, height);
      sea.addColorStop(0, "#0b2233");
      sea.addColorStop(0.35, "#061724");
      sea.addColorStop(1, "#04121c");
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Horizon hairline
      ctx.strokeStyle = "rgba(244, 241, 234, 0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // Subtle animated water shimmer & sun column reflection
      const rows = 28;
      for (let i = 0; i < rows; i += 1) {
        const p = i / rows;
        const y = horizonY + 6 + Math.pow(p, 1.55) * (height - horizonY - 10);
        const wave = Math.sin(tSec * 0.8 + i * 0.9) * (6 + p * 18);
        const span = (1 - p * 0.45) * (width * 0.24);
        const alpha = (1 - p) * 0.16;
        ctx.strokeStyle = `rgba(255, 214, 166, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1 + p * 0.8;
        ctx.beginPath();
        ctx.moveTo(sunX - span * 0.5 + wave, y);
        ctx.lineTo(sunX + span * 0.5 + wave, y);
        ctx.stroke();
      }

      // Floating telemetry beacons (representing discovery/audit/AI/approval buoys)
      if (variant === "hero") {
        const beacons = [
          { x: 0.22, yOffset: 34, color: "#ff3d81", phase: 0.2 },
          { x: 0.39, yOffset: 20, color: "#ffc233", phase: 1.4 },
          { x: 0.61, yOffset: 22, color: "#38a6ff", phase: 2.3 },
          { x: 0.78, yOffset: 38, color: "#2be3a0", phase: 3.1 },
        ];
        beacons.forEach((b) => {
          const bx = width * b.x + (pointerX - 0.5) * 16;
          const bob = Math.sin(tSec * 1.1 + b.phase) * 2.5;
          const by = horizonY + b.yOffset + bob;

          // Mast & reflection
          ctx.strokeStyle = "rgba(244, 241, 234, 0.35)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx, by - 18);
          ctx.stroke();

          // Beacon halo
          const bGlow = ctx.createRadialGradient(bx, by - 18, 1, bx, by - 18, 22);
          bGlow.addColorStop(0, b.color);
          bGlow.addColorStop(1, "rgba(4, 18, 28, 0)");
          ctx.fillStyle = bGlow;
          ctx.beginPath();
          ctx.arc(bx, by - 18, 22, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(bx, by - 18, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    };

    resize();
    drawFrame(0);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerX = e.clientX / Math.max(window.innerWidth, 1);
      pointerY = e.clientY / Math.max(window.innerHeight, 1);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    if (!prefersReduced) {
      const start = performance.now();
      const loop = (now: number) => {
        drawFrame((now - start) / 1000);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
    />
  );
}
