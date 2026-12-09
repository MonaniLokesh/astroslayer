"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { ELEMENT_COLOR, ZODIAC } from "@/lib/zodiac";
import { cn } from "@/lib/utils";

const CX = 200;
const CY = 200;
const R_OUT = 186;
const R_IN = 118;
const R_GLYPH = 152;

function polar(r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return {
    x: Math.round((CX + r * Math.cos(rad)) * 100) / 100,
    y: Math.round((CY + r * Math.sin(rad)) * 100) / 100,
  };
}

function sector(i: number) {
  const a0 = -105 + i * 30;
  const a1 = a0 + 30;
  const p0 = polar(R_OUT, a0);
  const p1 = polar(R_OUT, a1);
  const p2 = polar(R_IN, a1);
  const p3 = polar(R_IN, a0);
  return `M${p0.x} ${p0.y} A${R_OUT} ${R_OUT} 0 0 1 ${p1.x} ${p1.y} L${p2.x} ${p2.y} A${R_IN} ${R_IN} 0 0 0 ${p3.x} ${p3.y} Z`;
}

export function ZodiacExplorer() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const sign = ZODIAC[active];
  const color = ELEMENT_COLOR[sign.element];

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % 12), 3200);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <section className="relative overflow-hidden border-y bg-[radial-gradient(ellipse_at_center,rgba(201,160,102,0.16),transparent_60%)] px-5 py-24 md:px-8 md:py-32">
      <AmbientSky density={0.00028} meteors={false} className="opacity-85" />
      <div className="relative z-10 mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <Reveal>
          <div
            className="relative mx-auto aspect-square w-full max-w-[460px]"
            onPointerEnter={() => setPaused(true)}
            onPointerLeave={() => setPaused(false)}
          >
            <div
              className="absolute inset-[12%] rounded-full blur-3xl transition-colors duration-700"
              style={{ background: `${color}22` }}
              aria-hidden="true"
            />
            <svg viewBox="0 0 400 400" className="relative h-full w-full" role="group" aria-label="Zodiac wheel">
              <circle
                cx={CX}
                cy={CY}
                r={196}
                fill="none"
                stroke="rgba(201,160,102,0.35)"
                strokeDasharray="2 6"
                className="origin-center animate-[spin_120s_linear_infinite] [transform-box:fill-box]"
              />
              {ZODIAC.map((z, i) => {
                const mid = -90 + i * 30;
                const g = polar(R_GLYPH, mid);
                const isActive = i === active;
                return (
                  <g
                    key={z.name}
                    role="button"
                    tabIndex={0}
                    aria-label={`${z.name}, ${z.dates}`}
                    aria-pressed={isActive}
                    className="cursor-pointer outline-none"
                    onClick={() => setActive(i)}
                    onPointerEnter={() => setActive(i)}
                    onFocus={() => {
                      setPaused(true);
                      setActive(i);
                    }}
                    onBlur={() => setPaused(false)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight" || e.key === "ArrowDown") setActive((active + 1) % 12);
                      if (e.key === "ArrowLeft" || e.key === "ArrowUp") setActive((active + 11) % 12);
                    }}
                  >
                    <path
                      d={sector(i)}
                      fill={isActive ? `${ELEMENT_COLOR[z.element]}26` : "rgba(245,241,234,0.85)"}
                      stroke={isActive ? ELEMENT_COLOR[z.element] : "rgba(201,160,102,0.35)"}
                      strokeWidth={isActive ? 1.4 : 0.8}
                      className="transition-all duration-500"
                    />
                    <text
                      x={g.x}
                      y={g.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={isActive ? 26 : 20}
                      fill={isActive ? ELEMENT_COLOR[z.element] : "rgba(26,28,31,0.55)"}
                      className="select-none transition-all duration-500"
                    >
                      {z.glyph}
                    </text>
                  </g>
                );
              })}
              <circle cx={CX} cy={CY} r={R_IN - 10} fill="rgba(245,241,234,0.95)" stroke="rgba(201,160,102,0.35)" />
              {Array.from({ length: 36 }).map((_, i) => {
                const a = polar(R_IN - 10, i * 10);
                const b = polar(R_IN - (i % 3 === 0 ? 20 : 15), i * 10);
                return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="rgba(201,160,102,0.38)" strokeWidth={0.6} />;
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={sign.name}
                  initial={{ opacity: 0, scale: 0.85, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 1.1, filter: "blur(6px)" }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="text-5xl md:text-6xl" style={{ color }}>
                    {sign.glyph}
                  </div>
                  <div className="mt-1 font-display text-xl text-foreground md:text-2xl">{sign.name}</div>
                  <div className="text-xs tracking-wide text-muted-foreground">{sign.dates}</div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="text-xs uppercase tracking-[0.22em] text-primary">Explore the zodiac</p>
          <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">
            Twelve signs. <span className="italic text-primary">One chart that’s yours.</span>
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            Hover or tap the wheel. Your Sun sign is only the start — a full reading looks at all
            twelve houses and how they speak to each other.
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={sign.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="mt-8 rounded-xl border bg-card/70 p-6 backdrop-blur"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" style={{ borderColor: `${color}66`, color }}>
                  {sign.element}
                </Badge>
                <Badge variant="secondary">Ruled by {sign.ruler}</Badge>
                <Badge variant="secondary">{sign.keyword}</Badge>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-foreground/80">{sign.note}</p>
            </motion.div>
          </AnimatePresence>

          <div className="mt-6 flex flex-wrap gap-1.5" role="group" aria-label="Choose a sign">
            {ZODIAC.map((z, i) => (
              <button
                key={z.name}
                type="button"
                onClick={() => {
                  setActive(i);
                  setPaused(true);
                }}
                className={cn(
                  "h-9 w-9 rounded-full border text-base transition-all hover:border-primary/50 hover:shadow-[0_0_14px_-4px_rgba(201,160,102,0.35)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                  i === active
                    ? "border-primary bg-primary/15 text-primary shadow-[0_0_14px_-6px_rgba(201,160,102,0.3)]"
                    : "text-muted-foreground",
                )}
                aria-label={z.name}
              >
                {z.glyph}
              </button>
            ))}
          </div>

          <Button asChild className="mt-8" size="lg">
            <Link href="/book/birth-chart">
              Read my full chart <ArrowRight />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
