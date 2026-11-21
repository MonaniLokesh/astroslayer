import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { formatInr } from "@/lib/format";
import type { Package, Service } from "@/lib/types";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

function savingsOf(pkg: Package, services: Service[]) {
  const service = services.find((s) => s.slug === pkg.service_slug);
  if (!service) return { save: 0, individual: 0, service };
  const individual = service.price_inr * pkg.session_count;
  return { save: Math.max(individual - pkg.price_inr, 0), individual, service };
}

export function PackageGrid({ packages, services }: { packages: Package[]; services: Service[] }) {
  return (
    <Stagger className="grid gap-6 md:grid-cols-2">
      {packages.map((pkg, i) => {
        const { save, individual, service } = savingsOf(pkg, services);
        const featured = i === 0;
        return (
          <StaggerItem key={pkg.id} className="h-full">
            <div
              className={cn(
                "relative flex h-full flex-col rounded-2xl p-7 transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 md:p-8",
                featured
                  ? "border-glow animate-border-spin hover:shadow-[0_0_40px_-6px_rgba(201,160,102,0.55)]"
                  : "glow-hover border bg-card/60",
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-3xl">{pkg.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {pkg.session_count} sessions · valid {pkg.validity_days} days
                  </p>
                </div>
                {featured ? <Badge>Most chosen</Badge> : null}
              </div>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="font-display text-5xl">{formatInr(pkg.price_inr)}</span>
                {save > 0 ? (
                  <span className="text-sm text-muted-foreground line-through">{formatInr(individual)}</span>
                ) : null}
              </div>
              {save > 0 ? (
                <Badge className="mt-3 w-fit bg-emerald-600/12 text-emerald-800 hover:bg-emerald-600/12">
                  You save {formatInr(save)}
                </Badge>
              ) : null}
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{pkg.description}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {[
                  `${pkg.session_count}× ${service?.name ?? "sessions"}`,
                  "Book each session when you’re ready",
                  "Clear summary of next steps each time",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-foreground/85">
                    <Check className="size-4 text-primary" /> {f}
                  </li>
                ))}
              </ul>
              <Button
                asChild
                size="lg"
                variant={featured ? "default" : "secondary"}
                className="mt-8 rounded-full"
              >
                <Link href={`/contact?service=${pkg.service_slug}&package=${pkg.id}`}>Enquire to buy</Link>
              </Button>
            </div>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

export function PackagesPreview({ packages, services }: { packages: Package[]; services: Service[] }) {
  return (
    <section className="relative px-5 py-24 md:px-8 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,160,102,0.18),transparent_60%)]"
      />
      <div className="relative mx-auto max-w-content">
        <SectionHeading
          eyebrow="Packages"
          title="Depth over one-offs"
          description="Bundle sessions and save — use them as your questions unfold."
          align="center"
        />
        <div className="mx-auto mt-14 max-w-4xl">
          <PackageGrid packages={packages} services={services} />
        </div>
      </div>
    </section>
  );
}
