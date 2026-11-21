"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Starfield } from "./starfield";

/** Soft ambient motion — muted gold dust, no hot yellow washes. */
export function AmbientSky({
  className,
  density = 0.00028,
  meteors = true,
}: {
  className?: string;
  density?: number;
  meteors?: boolean;
}) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <motion.div
        className="absolute -left-[20%] top-[12%] h-[50vmin] w-[50vmin] rounded-full bg-[#c9a066]/20 blur-[100px]"
        animate={{ x: [0, 50, -15, 0], y: [0, 30, -20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-[14%] top-[4%] h-[46vmin] w-[46vmin] rounded-full bg-[#dcc08a]/22 blur-[110px]"
        animate={{ x: [0, -45, 25, 0], y: [0, 35, 10, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-8%] left-[30%] h-[40vmin] w-[40vmin] rounded-full bg-[#c9a066]/14 blur-[120px]"
        animate={{ x: [0, 35, -25, 0], y: [0, -30, 12, 0] }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute left-[20%] top-[30%] size-[200px] rounded-full border border-primary/20"
        animate={{ scale: [0.75, 1.25, 0.75], opacity: [0.28, 0, 0.28] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeOut" }}
      />
      <motion.div
        className="absolute right-[24%] top-[44%] size-[160px] rounded-full border border-primary/15"
        animate={{ scale: [0.8, 1.35, 0.8], opacity: [0.22, 0, 0.22] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeOut", delay: 3 }}
      />

      <div className="bg-grid mask-fade-y absolute inset-0 opacity-[0.28]" />

      <Starfield density={density} meteors={meteors} />
    </div>
  );
}
