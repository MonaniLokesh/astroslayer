import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { PageHeader } from "@/components/marketing/page-header";
import { ServiceGrid } from "@/components/marketing/services-preview";
import { getCatalog } from "@/lib/catalog";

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
      <section className="mx-auto max-w-content px-5 py-20 md:px-8 md:py-24">
        <ServiceGrid services={services} />
      </section>
      <CtaBand />
    </>
  );
}
