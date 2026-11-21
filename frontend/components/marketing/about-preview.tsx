import Link from "next/link";
import { ArrowRight, Globe, GraduationCap, Orbit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { SectionHeading } from "./section-heading";

const FACTS = [
  { icon: GraduationCap, title: "Experience", body: "12+ years · 2,000+ sessions" },
  { icon: Orbit, title: "Focus", body: "Natal, career, compatibility" },
  { icon: Globe, title: "Languages", body: "English · Hindi" },
];

export function AboutPreview() {
  return (
    <section id="about" className="relative scroll-mt-24 px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-content">
        <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <SectionHeading
            eyebrow="About"
            title="A quiet room for serious questions"
            description="AstroSlayer is a single-practitioner practice — natal charts, career timing, and relationships, read with calm clarity. No marketplace noise, no fear-selling."
          />
          <Reveal delay={0.1} className="flex flex-wrap gap-3 lg:justify-end lg:pb-1">
            <Button asChild size="lg" className="group rounded-full px-7">
              <Link href="/about">
                More about the practice
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="rounded-full">
              <Link href="/book/birth-chart">Book a session</Link>
            </Button>
          </Reveal>
        </div>

        <Stagger className="mt-14 grid gap-4 sm:grid-cols-3">
          {FACTS.map((f) => (
            <StaggerItem key={f.title} className="h-full">
              <SpotlightCard className="h-full p-5 md:p-6">
                <f.icon className="size-5 text-primary" />
                <p className="mt-3 text-xs uppercase tracking-[0.18em] text-primary">{f.title}</p>
                <p className="mt-1.5 text-sm text-foreground md:text-base">{f.body}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
