import type { Metadata } from "next";
import { CtaBand } from "@/components/marketing/cta-band";
import { PackageGrid } from "@/components/marketing/packages-preview";
import { PageHeader } from "@/components/marketing/page-header";
import { getCatalog } from "@/lib/catalog";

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
      <section className="mx-auto max-w-4xl px-5 py-20 md:px-8 md:py-24">
        <PackageGrid packages={packages} services={services} />
      </section>
      <CtaBand />
    </>
  );
}
