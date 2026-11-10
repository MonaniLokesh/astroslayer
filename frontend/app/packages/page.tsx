import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/marketing/page-header";
import { getCatalog } from "@/lib/api";
import { formatInr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Packages",
  description: "Multi-session astrology packages with savings versus booking individually.",
};

export default async function PackagesPage() {
  const { packages, services } = await getCatalog();

  return (
    <>
      <PageHeader
        eyebrow="Packages"
        title="More room to go deep"
        description="Buy a bundle once, then book sessions as credits within the validity window."
      />
      <section className="mx-auto max-w-content px-5 py-16 md:px-8 md:py-20">
        <ul className="grid gap-10 md:grid-cols-2">
          {packages.map((pkg) => {
            const service = services.find((s) => s.slug === pkg.service_slug);
            const individual = service ? service.price_inr * pkg.session_count : 0;
            const save = individual > pkg.price_inr ? individual - pkg.price_inr : 0;

            return (
              <li key={pkg.id} className="border border-ink/10 bg-mist/40 p-8">
                <h2 className="font-display text-3xl text-ink">{pkg.name}</h2>
                <p className="mt-2 text-sm text-ink/55">
                  {pkg.session_count} sessions · {pkg.validity_days} days validity
                </p>
                <p className="mt-6 font-display text-4xl text-ink">{formatInr(pkg.price_inr)}</p>
                {save > 0 ? (
                  <p className="mt-1 text-sm text-gold">Save {formatInr(save)} vs individual</p>
                ) : null}
                <p className="mt-5 text-sm leading-relaxed text-ink/70">{pkg.description}</p>
                <Link
                  href="/contact"
                  className="mt-8 inline-block rounded-sm bg-ink px-5 py-2.5 text-sm text-paper hover:bg-ink-soft"
                >
                  Enquire to buy
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
