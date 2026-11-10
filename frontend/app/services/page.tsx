import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/marketing/page-header";
import { getCatalog } from "@/lib/api";
import { formatInr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Services",
  description: "Astrology consultation types, durations, and prices.",
};

export default async function ServicesPage() {
  const { services } = await getCatalog();

  return (
    <>
      <PageHeader
        eyebrow="Services"
        title="Choose the reading that fits"
        description="Every session includes birth-detail intake and a clear summary of next steps."
      />
      <section className="mx-auto max-w-content px-5 py-16 md:px-8 md:py-20">
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {services.map((service) => (
            <li key={service.id} className="grid gap-4 py-10 md:grid-cols-[1.5fr_auto] md:items-end">
              <div>
                <h2 className="font-display text-3xl text-ink">{service.name}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/65">
                  {service.description}
                </p>
                <p className="mt-4 text-sm text-ink/50">
                  {service.duration_min} minutes · {formatInr(service.price_inr)}
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex h-fit justify-center rounded-sm bg-gold px-5 py-2.5 text-sm font-medium text-ink hover:bg-gold-bright"
              >
                Book now
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
