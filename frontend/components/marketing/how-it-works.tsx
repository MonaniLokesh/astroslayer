"use client";

import { motion } from "motion/react";
import { CalendarCheck, MessageCircle, NotebookPen } from "lucide-react";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { SectionHeading } from "./section-heading";

const STEPS = [
  {
    icon: MessageCircle,
    title: "Share your question",
    body: "Pick a session and send your birth date, time, and place — plus what’s on your mind.",
  },
  {
    icon: CalendarCheck,
    title: "Meet at your time",
    body: "Phone, Google Meet. Shown in your timezone, no back-and-forth.",
  },
  {
    icon: NotebookPen,
    title: "Leave with a plan",
    body: "A calm walkthrough of your chart and a clear summary of practical next steps.",
  },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden px-5 py-24 md:px-8 md:py-32">
      <AmbientSky density={0.00024} meteors={false} className="opacity-80" />
      <div className="relative z-10 mx-auto max-w-content">
        <SectionHeading eyebrow="How it works" title="Three steps to clarity" align="center" />
        <div className="relative mt-16 grid gap-10 md:grid-cols-3 md:gap-6">
          <div aria-hidden="true" className="absolute left-[16%] right-[16%] top-7 hidden h-px bg-border md:block">
            <motion.div
              className="h-full origin-left bg-gradient-to-r from-primary/0 via-primary to-primary/0"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          {STEPS.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.25 }}
              className="relative text-center"
            >
              <div className="relative mx-auto flex size-14 items-center justify-center rounded-full border border-primary/40 bg-card text-primary shadow-[0_0_30px_-6px_rgba(201,160,102,0.45)] transition-shadow duration-300 hover:shadow-[0_0_24px_-6px_rgba(201,160,102,0.4)]">
                <s.icon className="size-6" />
                <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
