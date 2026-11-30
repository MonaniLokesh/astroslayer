import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { formatInr } from "@/lib/format";
import { MODE_LABEL, SERVICE_ICON } from "@/lib/service-meta";
import type { Service } from "@/lib/types";
import { SectionHeading } from "./section-heading";

const HOMEPAGE_SERVICE_SLUGS = [
  "karmic-birth-chart",
  "spiritual-guidance",
  "mantra-healing",
] as const;

export function ServiceGrid({ services }: { services: Service[] }) {
  return (
    <Stagger className="grid gap-5 md:grid-cols-3">
      {services.map((service) => {
        const Icon = SERVICE_ICON[service.slug] ?? Sparkles;
        return (
          <StaggerItem key={service.id} className="h-full">
            <SpotlightCard className="flex h-full flex-col p-6 transition-transform duration-500 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                  <Icon className="size-5" />
                </span>
                <Badge variant="secondary" className="gap-1">
                  <Clock className="size-3" /> {service.duration_min} min
                </Badge>
              </div>
              <h3 className="mt-6 font-display text-2xl">{service.name}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                {service.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {service.modes.map((m) => (
                  <span key={m} className="rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">
                    {MODE_LABEL[m] ?? m}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex items-center justify-between border-t pt-5">
                <span className="font-display text-2xl text-primary">{formatInr(service.price_inr)}</span>
                <Button asChild size="sm" variant="secondary" className="group/btn rounded-full">
                  <Link href={`/book/${service.slug}`}>
                    Book
                    <ArrowUpRight className="transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                  </Link>
                </Button>
              </div>
            </SpotlightCard>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

export function ServicesPreview({ services }: { services: Service[] }) {
  const bySlug = new Map(services.map((s) => [s.slug, s]));
  const preview = HOMEPAGE_SERVICE_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (s): s is Service => Boolean(s),
  );

  return (
    <section className="px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto max-w-content">
        <SectionHeading
          eyebrow="Services"
          title="Readings shaped around your question"
          description="Every session includes birth-detail intake and a clear summary of next steps."
        />
        <div className="mt-12">
          <ServiceGrid services={preview} />
        </div>
        <div className="mt-10 flex justify-center">
          <Button asChild size="lg" variant="secondary" className="group rounded-full px-7">
            <Link href="/services">
              View all services
              <ArrowRight className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
