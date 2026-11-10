"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Star = { x: number; y: number; r: number; depth: number; phase: number; speed: number };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

export function Starfield({
  className,
  density = 0.00018,
  meteors = true,
}: {
  className?: string;
  density?: number;
  meteors?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];
    let shooting: Meteor | null = null;
    let frame = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(width * height * density);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.1 + 0.25,
        depth: Math.random() * 0.8 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.004,
      }));
    }

    function onPointer(e: PointerEvent) {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      for (const s of stars) {
        const twinkle = reduced ? 0.7 : 0.45 + Math.sin(t * s.speed * 0.06 + s.phase) * 0.35;
        const px = s.x - pointer.x * 14 * s.depth;
        const py = s.y - pointer.y * 10 * s.depth;
        ctx!.beginPath();
        ctx!.arc(px, py, s.r, 0, Math.PI * 2);
        ctx!.fillStyle = s.depth > 0.85 ? `rgba(243,220,180,${twinkle})` : `rgba(232,236,241,${twinkle})`;
        ctx!.fill();
      }

      if (meteors && !reduced) {
        if (!shooting && Math.random() < 0.004) {
          shooting = {
            x: Math.random() * width * 0.8 + width * 0.2,
            y: Math.random() * height * 0.3,
            vx: -(Math.random() * 6 + 6),
            vy: Math.random() * 2.5 + 2,
            life: 1,
          };
        }
        if (shooting) {
          const m = shooting;
          const grad = ctx!.createLinearGradient(m.x, m.y, m.x - m.vx * 10, m.y - m.vy * 10);
          grad.addColorStop(0, `rgba(243,220,180,${m.life})`);
          grad.addColorStop(1, "rgba(243,220,180,0)");
          ctx!.strokeStyle = grad;
          ctx!.lineWidth = 1.2;
          ctx!.beginPath();
          ctx!.moveTo(m.x, m.y);
          ctx!.lineTo(m.x - m.vx * 10, m.y - m.vy * 10);
          ctx!.stroke();
          m.x += m.vx;
          m.y += m.vy;
          m.life -= 0.012;
          if (m.life <= 0 || m.x < -100 || m.y > height + 100) shooting = null;
        }
      }

      if (!reduced) frame = requestAnimationFrame(draw);
    }

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [density, meteors]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}
