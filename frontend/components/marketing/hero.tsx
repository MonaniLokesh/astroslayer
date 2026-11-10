"use client";

import Link from "next/link";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Starfield } from "@/components/motion/starfield";
import { useHydrated } from "@/lib/use-hydrated";
import { ChartWheel } from "./chart-wheel";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ businessName, tagline }: { businessName: string; tagline: string }) {
  const hydrated = useHydrated();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const wheelY = useTransform(scrollYProgress, [0, 1], [0, -80]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 20 });
  const sy = useSpring(my, { stiffness: 60, damping: 20 });
  const wheelX = useTransform(sx, (v) => v * -24);
  const wheelTilt = useTransform(sy, (v) => v * -16);

  function onPointerMove(e: React.PointerEvent) {
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  }

  const letters = Array.from(businessName);
  // Avoid SSR/hydration stuck at opacity:0 — only play enter anim after mount.
  const enter = hydrated;

  return (
    <section
      ref={ref}
      onPointerMove={onPointerMove}
      className="relative min-h-[100svh] overflow-hidden bg-void"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 75% 35%, rgba(201,160,102,0.16), transparent 60%), radial-gradient(ellipse 50% 40% at 10% 85%, rgba(110,140,190,0.14), transparent 55%), linear-gradient(170deg, #0a0f16 0%, #0f1722 50%, #0a0f16 100%)",
        }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-[#6e8cbe]/10 blur-[110px]"
        animate={enter ? { x: [0, 60, 0], y: [0, -40, 0] } : undefined}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute -right-20 top-10 h-[380px] w-[380px] rounded-full bg-primary/15 blur-[120px]"
        animate={enter ? { x: [0, -50, 0], y: [0, 50, 0] } : undefined}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <Starfield />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 top-1/2 w-[min(110vw,620px)] -translate-y-1/2 text-primary/25 [perspective:800px] md:right-0 md:w-[640px]"
      >
        <motion.div style={enter ? { y: wheelY, x: wheelX, rotateX: wheelTilt } : undefined}>
          <motion.div
            initial={false}
            animate={enter ? { opacity: 1, scale: 1, rotate: 0 } : { opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 2, ease }}
          >
            <ChartWheel className="h-full w-full" />
          </motion.div>
        </motion.div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent"
      />

      <motion.div
        style={enter ? { y: contentY, opacity: contentOpacity } : undefined}
        className="relative z-10 mx-auto flex min-h-[100svh] max-w-content flex-col justify-end px-5 pb-24 pt-32 md:justify-center md:px-8 md:pb-28"
      >
        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease }}
          className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-muted-foreground backdrop-blur"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          Now booking consultations
        </motion.div>

        <h1 className="sr-only">{businessName}</h1>
        <p
          aria-hidden="true"
          className="font-display text-[clamp(3.6rem,12vw,8.5rem)] leading-[0.9] tracking-tight text-foreground"
        >
          {letters.map((ch, i) =>
            enter ? (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.9, delay: 0.05 + i * 0.04, ease }}
              >
                {ch === " " ? "\u00A0" : ch}
              </motion.span>
            ) : (
              <span key={i} className="inline-block">
                {ch === " " ? "\u00A0" : ch}
              </span>
            ),
          )}
        </p>

        <motion.p
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: enter ? 0.35 : 0, ease }}
          className="mt-6 max-w-xl font-display text-2xl font-light leading-snug text-foreground/90 md:text-3xl"
        >
          Clarity under a <span className="text-gradient-copper animate-shimmer italic">quieter sky</span>
        </motion.p>
        <motion.p
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: enter ? 0.45 : 0, ease }}
          className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg"
        >
          {tagline}
        </motion.p>

        <motion.div
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: enter ? 0.55 : 0, ease }}
          className="mt-9 flex flex-wrap items-center gap-3"
        >
          <Button
            asChild
            size="lg"
            className="group relative overflow-hidden rounded-full px-7 shadow-[0_0_40px_-8px_rgba(201,160,102,0.7)]"
          >
            <Link href="#match">
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              Find your session
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="ghost" className="rounded-full text-muted-foreground hover:text-foreground">
            <Link href="/services">Browse services</Link>
          </Button>
        </motion.div>

        <motion.p
          initial={false}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: enter ? 0.7 : 0 }}
          className="mt-10 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground/80"
        >
          <ShieldCheck className="size-3.5 text-primary" />
          Private sessions · Asia/Kolkata hours
        </motion.p>
      </motion.div>

      <motion.a
        href="#match"
        aria-label="Scroll to Match Finder"
        initial={false}
        animate={enter ? { opacity: 1, y: [0, 8, 0] } : { opacity: 1 }}
        transition={{ y: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 text-muted-foreground hover:text-foreground md:block"
      >
        <ChevronDown className="size-6" />
      </motion.a>
    </section>
  );
}
