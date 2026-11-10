"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Clock,
  Heart,
  Hourglass,
  Layers,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Reveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { formatInr } from "@/lib/format";
import type { Package, Service } from "@/lib/types";

type Topic = "self" | "career" | "relationship" | "timing";
type Depth = "single" | "package";
type Step = 0 | 1 | 2;

const TOPICS: { id: Topic; label: string; hint: string; slug: string; icon: LucideIcon }[] = [
  { id: "self", label: "Myself", hint: "Patterns, strengths, life path", slug: "birth-chart", icon: Sun },
  { id: "career", label: "Career", hint: "Work, timing, purpose", slug: "career", icon: Briefcase },
  { id: "relationship", label: "Relationship", hint: "Marriage & compatibility", slug: "compatibility", icon: Heart },
  { id: "timing", label: "Timing", hint: "When to move, wait, or begin", slug: "birth-chart", icon: Hourglass },
];

const WHY: Record<Topic, string> = {
  self: "A natal reading gives the clearest map of your chart before diving into a single life area.",
  career: "Career & Purpose focuses on work cycles, moves, and how your chart supports the path you are building.",
  relationship: "Marriage & Compatibility looks at dynamics between charts and practical themes for harmony.",
  timing: "Timing questions land best in a Birth Chart Reading, where planetary periods and windows are read together.",
};

const STEP_LABELS = ["Your question", "How deep", "Your match"];

export function MatchFinder({ services, packages }: { services: Service[]; packages: Package[] }) {
  const [step, setStep] = useState<Step>(0);
  const [dir, setDir] = useState(1);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [depth, setDepth] = useState<Depth | null>(null);

  const selectedTopic = TOPICS.find((t) => t.id === topic) ?? null;
  const service = useMemo(
    () => (selectedTopic ? services.find((s) => s.slug === selectedTopic.slug) ?? null : null),
    [selectedTopic, services],
  );
  const pkg = useMemo(
    () => (service ? packages.find((p) => p.service_slug === service.slug) ?? null : null),
    [packages, service],
  );

  function go(next: Step) {
    setDir(next > step ? 1 : -1);
    setStep(next);
  }

  function reset() {
    setTopic(null);
    setDepth(null);
    go(0);
  }

  const usePackage = depth === "package" && pkg;
  // Packages still enquire via contact; single sessions go to calendar booking.
  const bookHref = service
    ? usePackage
      ? `/contact?service=${service.slug}&package=${pkg.id}`
      : `/book/${service.slug}`
    : "/contact";

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d * 40, filter: "blur(4px)" }),
    center: { opacity: 1, x: 0, filter: "blur(0px)" },
    exit: (d: number) => ({ opacity: 0, x: d * -40, filter: "blur(4px)" }),
  };

  return (
    <section id="match" className="relative scroll-mt-20 px-5 py-24 md:px-8 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/50 to-transparent"
      />
      <div className="mx-auto max-w-content">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Badge variant="outline" className="gap-1.5 border-primary/30 text-primary">
            <Sparkles className="size-3" /> Match Finder
          </Badge>
          <h2 className="mt-4 font-display text-4xl leading-tight md:text-5xl">
            What do you need clarity on?
          </h2>
          <p className="mt-3 text-muted-foreground">
            Three quick taps. We suggest the right session — no account needed.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mx-auto mt-12 max-w-3xl">
          <div className="rounded-2xl border bg-card/50 p-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur md:p-8">
            <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground">
              <div className="flex gap-4">
                {STEP_LABELS.map((label, i) => (
                  <span
                    key={label}
                    className={i <= step ? "text-foreground transition-colors" : "transition-colors"}
                  >
                    <span className={i <= step ? "text-primary" : ""}>0{i + 1}</span>{" "}
                    <span className="hidden sm:inline">{label}</span>
                  </span>
                ))}
              </div>
              {step > 0 ? (
                <Button variant="ghost" size="sm" onClick={() => go((step - 1) as Step)} className="h-7 px-2">
                  <ArrowLeft /> Back
                </Button>
              ) : null}
            </div>
            <Progress value={((step + 1) / 3) * 100} className="mt-3 h-1 bg-white/5" />

            <div className="relative mt-8 min-h-[300px] overflow-hidden sm:min-h-[260px]">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                {step === 0 ? (
                  <motion.div
                    key="topic"
                    custom={dir}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="grid gap-3 sm:grid-cols-2"
                    role="group"
                    aria-label="Choose a topic"
                  >
                    {TOPICS.map((item, i) => (
                      <motion.button
                        key={item.id}
                        type="button"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setTopic(item.id);
                          setDepth(null);
                          go(1);
                        }}
                        className="rounded-xl text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <SpotlightCard className="h-full p-5">
                          <div className="flex items-start gap-4">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                              <item.icon className="size-5" />
                            </span>
                            <span>
                              <span className="block font-display text-xl">{item.label}</span>
                              <span className="mt-0.5 block text-sm text-muted-foreground">{item.hint}</span>
                            </span>
                          </div>
                        </SpotlightCard>
                      </motion.button>
                    ))}
                  </motion.div>
                ) : null}

                {step === 1 ? (
                  <motion.div
                    key="depth"
                    custom={dir}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="grid gap-3 sm:grid-cols-2"
                    role="group"
                    aria-label="Choose session depth"
                  >
                    {[
                      {
                        id: "single" as const,
                        icon: Clock,
                        title: "Single session",
                        body: service
                          ? `${service.duration_min} min · ${formatInr(service.price_inr)}`
                          : "One focused reading",
                        disabled: false,
                      },
                      {
                        id: "package" as const,
                        icon: Layers,
                        title: "Package",
                        body: pkg
                          ? `${pkg.session_count} sessions · ${formatInr(pkg.price_inr)}`
                          : "No package for this topic yet",
                        disabled: !pkg,
                      },
                    ].map((opt) => (
                      <motion.button
                        key={opt.id}
                        type="button"
                        disabled={opt.disabled}
                        whileTap={opt.disabled ? undefined : { scale: 0.97 }}
                        onClick={() => {
                          setDepth(opt.id);
                          go(2);
                        }}
                        className="rounded-xl text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <SpotlightCard className="h-full p-6">
                          <opt.icon className="size-6 text-primary" />
                          <span className="mt-4 block font-display text-2xl">{opt.title}</span>
                          <span className="mt-1 block text-sm text-muted-foreground">{opt.body}</span>
                          {opt.id === "package" && pkg ? (
                            <Badge className="mt-4 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15">
                              Best value
                            </Badge>
                          ) : null}
                        </SpotlightCard>
                      </motion.button>
                    ))}
                  </motion.div>
                ) : null}

                {step === 2 && service && topic ? (
                  <motion.div
                    key="result"
                    custom={dir}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="border-glow animate-border-spin rounded-xl p-6 md:p-8">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-primary">Your match</p>
                          <motion.h3
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.15 }}
                            className="mt-2 font-display text-3xl md:text-4xl"
                          >
                            {usePackage ? pkg.name : service.name}
                          </motion.h3>
                        </div>
                        <motion.p
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.25 }}
                          className="font-display text-3xl text-primary"
                        >
                          {formatInr(usePackage ? pkg.price_inr : service.price_inr)}
                        </motion.p>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {usePackage ? (
                          <>
                            <Badge variant="secondary">{pkg.session_count} sessions</Badge>
                            <Badge variant="secondary">Valid {pkg.validity_days} days</Badge>
                          </>
                        ) : (
                          <Badge variant="secondary">{service.duration_min} minutes</Badge>
                        )}
                        <Badge variant="secondary">Phone or video</Badge>
                      </div>
                      <p className="mt-5 max-w-xl text-sm leading-relaxed text-foreground/80">{WHY[topic]}</p>
                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <Button asChild size="lg" className="group rounded-full">
                          <Link href={bookHref}>
                            {usePackage ? "Enquire to buy package" : "Pick a time & pay"}
                            <ArrowRight className="transition-transform group-hover:translate-x-1" />
                          </Link>
                        </Button>
                        <Button variant="ghost" onClick={reset} className="rounded-full text-muted-foreground">
                          <RotateCcw /> Start over
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
