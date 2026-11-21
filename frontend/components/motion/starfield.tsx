"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type Dust = {
  x: number;
  y: number;
  r: number;
  depth: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  glow: boolean;
};

type Orb = { x: number; y: number; r: number; phase: number; speed: number; vx: number; vy: number };
type Streak = { x: number; y: number; vx: number; vy: number; life: number };

export function Starfield({
  className,
  density = 0.00032,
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
    let dust: Dust[] = [];
    let orbs: Orb[] = [];
    let streak: Streak | null = null;
    let frame = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -9999, py: -9999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(48, Math.round(width * height * density));
      dust = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.5,
        depth: Math.random() * 0.85 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.022 + 0.006,
        driftX: (Math.random() - 0.5) * 0.28,
        driftY: (Math.random() - 0.5) * 0.18 - 0.06,
        glow: Math.random() > 0.55,
      }));
      const orbCount = Math.max(5, Math.round((width * height) / 120000));
      orbs = Array.from({ length: orbCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 120 + 70,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.0008 + 0.0003,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.16,
      }));
    }

    function onPointer(e: PointerEvent) {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      const rect = canvas!.getBoundingClientRect();
      pointer.px = e.clientX - rect.left;
      pointer.py = e.clientY - rect.top;
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      for (const o of orbs) {
        if (!reduced) {
          o.x += o.vx;
          o.y += o.vy;
          if (o.x < -o.r) o.x = width + o.r;
          if (o.x > width + o.r) o.x = -o.r;
          if (o.y < -o.r) o.y = height + o.r;
          if (o.y > height + o.r) o.y = -o.r;
        }
        const pulse = reduced ? 0.5 : 0.35 + Math.sin(t * o.speed + o.phase) * 0.2;
        const grad = ctx!.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        grad.addColorStop(0, `rgba(201,160,102,${0.14 * pulse})`);
        grad.addColorStop(0.45, `rgba(201,160,102,${0.06 * pulse})`);
        grad.addColorStop(1, "rgba(201,160,102,0)");
        ctx!.fillStyle = grad;
        ctx!.beginPath();
        ctx!.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      if (!reduced && pointer.px > -1000) {
        const gx = pointer.px - pointer.x * 10;
        const gy = pointer.py - pointer.y * 8;
        const glow = ctx!.createRadialGradient(gx, gy, 0, gx, gy, 150);
        glow.addColorStop(0, "rgba(201,160,102,0.18)");
        glow.addColorStop(0.4, "rgba(201,160,102,0.07)");
        glow.addColorStop(1, "rgba(201,160,102,0)");
        ctx!.fillStyle = glow;
        ctx!.beginPath();
        ctx!.arc(gx, gy, 150, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Positions for constellation links (glow particles only)
      const anchors: { x: number; y: number }[] = [];

      for (const s of dust) {
        if (!reduced) {
          s.x += s.driftX * s.depth;
          s.y += s.driftY * s.depth;
          if (s.x < -6) s.x = width + 6;
          if (s.x > width + 6) s.x = -6;
          if (s.y < -6) s.y = height + 6;
          if (s.y > height + 6) s.y = -6;
        }
        const twinkle = reduced ? 0.7 : 0.35 + Math.sin(t * s.speed * 0.1 + s.phase) * 0.5;
        const px = s.x - pointer.x * 20 * s.depth;
        const py = s.y - pointer.y * 14 * s.depth;

        if (s.glow) {
          anchors.push({ x: px, y: py });
          const halo = ctx!.createRadialGradient(px, py, 0, px, py, s.r * 7);
          halo.addColorStop(0, `rgba(201,160,102,${twinkle * 0.4})`);
          halo.addColorStop(1, "rgba(201,160,102,0)");
          ctx!.fillStyle = halo;
          ctx!.beginPath();
          ctx!.arc(px, py, s.r * 7, 0, Math.PI * 2);
          ctx!.fill();
        }

        ctx!.beginPath();
        ctx!.arc(px, py, s.r * (s.glow ? 1.15 : 1), 0, Math.PI * 2);
        const alpha = Math.min(0.85, twinkle * (s.glow ? 0.8 : 0.55));
        ctx!.fillStyle = `rgba(201,160,102,${alpha})`;
        ctx!.fill();
      }

      // Soft constellation lines between nearby bright points
      ctx!.lineWidth = 0.6;
      for (let i = 0; i < anchors.length; i++) {
        let linked = 0;
        for (let j = i + 1; j < anchors.length && linked < 2; j++) {
          const dx = anchors[i].x - anchors[j].x;
          const dy = anchors[i].y - anchors[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 100) {
            const a = (1 - dist / 100) * 0.2;
            ctx!.strokeStyle = `rgba(201,160,102,${a})`;
            ctx!.beginPath();
            ctx!.moveTo(anchors[i].x, anchors[i].y);
            ctx!.lineTo(anchors[j].x, anchors[j].y);
            ctx!.stroke();
            linked++;
          }
        }
      }

      if (meteors && !reduced) {
        if (!streak && Math.random() < 0.008) {
          streak = {
            x: Math.random() * width * 0.9 + width * 0.05,
            y: Math.random() * height * 0.4,
            vx: -(Math.random() * 5 + 4),
            vy: Math.random() * 2.2 + 1.4,
            life: 1,
          };
        }
        if (streak) {
          const m = streak;
          const len = 18;
          const grad = ctx!.createLinearGradient(m.x, m.y, m.x - m.vx * len, m.y - m.vy * len);
          grad.addColorStop(0, `rgba(201,160,102,${m.life * 0.85})`);
          grad.addColorStop(0.4, `rgba(201,160,102,${m.life * 0.45})`);
          grad.addColorStop(1, "rgba(201,160,102,0)");
          ctx!.strokeStyle = grad;
          ctx!.lineWidth = 1.4;
          ctx!.lineCap = "round";
          ctx!.beginPath();
          ctx!.moveTo(m.x, m.y);
          ctx!.lineTo(m.x - m.vx * len, m.y - m.vy * len);
          ctx!.stroke();

          const tip = ctx!.createRadialGradient(m.x, m.y, 0, m.x, m.y, 8);
          tip.addColorStop(0, `rgba(201,160,102,${m.life * 0.7})`);
          tip.addColorStop(1, "rgba(201,160,102,0)");
          ctx!.fillStyle = tip;
          ctx!.beginPath();
          ctx!.arc(m.x, m.y, 8, 0, Math.PI * 2);
          ctx!.fill();

          m.x += m.vx;
          m.y += m.vy;
          m.life -= 0.01;
          if (m.life <= 0 || m.x < -140 || m.y > height + 140) streak = null;
        }
      }

      if (!reduced) frame = requestAnimationFrame(draw);
    }

    resize();
    if (reduced) {
      draw(0);
    } else {
      frame = requestAnimationFrame(draw);
    }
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
