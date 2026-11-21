import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, GraduationCap, Orbit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { ChartWheel } from "@/components/marketing/chart-wheel";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHeader } from "@/components/marketing/page-header";
import { StatsBand } from "@/components/marketing/stats-band";

export const metadata: Metadata = {
  title: "About",
  description: "Meet the astrologer behind AstroSlayer — approach, experience, and languages.",
};

const facts = [
  { icon: GraduationCap, title: "Experience", body: "12+ years consulting · 2,000+ sessions" },
  { icon: Orbit, title: "Specialisations", body: "Natal charts, career timing, marriage & compatibility, remedies" },
  { icon: Globe, title: "Languages", body: "English · Hindi" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Calm guidance, grounded in the chart"
        description="A single-practitioner practice — not a marketplace."
      />
      <section className="mx-auto max-w-content px-5 py-20 md:px-8 md:py-28">
        <div className="grid items-center gap-14 md:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border bg-[radial-gradient(ellipse_70%_60%_at_40%_30%,rgba(201,160,102,0.28),transparent_60%),linear-gradient(160deg,#f5f1ea,#ebe6dc_55%,#e3ddd2)]">
              <div className="absolute inset-0 flex items-center justify-center p-10 text-primary/50">
                <ChartWheel className="h-full w-full" />
              </div>
              <Badge variant="secondary" className="absolute bottom-5 left-5 backdrop-blur">
                Portrait coming soon
              </Badge>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="space-y-6 text-lg leading-relaxed text-muted-foreground">
            <p>
              AstroSlayer is built as a quiet room for serious questions — career timing,
              relationships, and the patterns you keep meeting in your chart.
            </p>
            <p>
              Readings stay practical: what the chart shows, what it does not guarantee, and what
              you can do next. No neon fear, no endless upsells.
            </p>
            <Button asChild size="lg" className="group rounded-full">
              <Link href="/book/birth-chart">
                Book a consultation <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </Reveal>
        </div>
        <Stagger className="mt-20 grid gap-5 md:grid-cols-3">
          {facts.map((f) => (
            <StaggerItem key={f.title} className="h-full">
              <SpotlightCard className="h-full p-6">
                <f.icon className="size-6 text-primary" />
                <p className="mt-4 text-xs uppercase tracking-[0.18em] text-primary">{f.title}</p>
                <p className="mt-2 text-foreground">{f.body}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      <StatsBand />
      <div className="pt-24 md:pt-32">
        <CtaBand />
      </div>
    </>
  );
}
