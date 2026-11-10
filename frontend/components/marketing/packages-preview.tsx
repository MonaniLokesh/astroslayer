import Link from "next/link";
import { formatInr } from "@/lib/format";
import type { Package, Service } from "@/lib/types";

function savings(pkg: Package, services: Service[]): string | null {
  const service = services.find((s) => s.slug === pkg.service_slug);
  if (!service) return null;
  const individual = service.price_inr * pkg.session_count;
  const save = individual - pkg.price_inr;
  if (save <= 0) return null;
  return `Save ${formatInr(save)}`;
}

export function PackagesPreview({
  packages,
  services,
}: {
  packages: Package[];
  services: Service[];
}) {
  return (
    <section className="bg-mist px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-content">
        <p className="text-xs uppercase tracking-[0.22em] text-gold">Packages</p>
        <h2 className="mt-3 max-w-md font-display text-4xl leading-tight text-ink md:text-5xl">
          Depth over one-offs
        </h2>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {packages.map((pkg) => (
            <article key={pkg.id} className="border-t border-ink/15 pt-6">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-display text-2xl text-ink">{pkg.name}</h3>
                <p className="text-sm font-medium text-ink">{formatInr(pkg.price_inr)}</p>
              </div>
              <p className="mt-2 text-sm text-ink/55">
                {pkg.session_count} sessions · valid {pkg.validity_days} days
                {savings(pkg, services) ? ` · ${savings(pkg, services)}` : ""}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink/70">{pkg.description}</p>
              <Link
                href="/contact"
                className="mt-6 inline-block text-sm font-medium text-ink underline decoration-gold underline-offset-4"
              >
                Enquire to buy
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
