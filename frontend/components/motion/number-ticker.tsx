"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { useHydrated } from "@/lib/use-hydrated";

export function NumberTicker({
  value,
  suffix = "",
  duration = 1.8,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const hydrated = useHydrated();
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const format = (n: number) => `${Math.round(n).toLocaleString("en-IN")}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !hydrated) return;
    if (!inView || reduced) {
      el.textContent = format(value);
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        el.textContent = format(n);
      },
    });
    return () => controls.stop();
  }, [hydrated, inView, value, suffix, duration, reduced]);

  // SSR + first paint: show the real number so stats never look blank.
  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}
