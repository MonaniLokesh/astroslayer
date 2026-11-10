import { FaqTeaser } from "@/components/marketing/faq-teaser";
import { Hero } from "@/components/marketing/hero";
import { PackagesPreview } from "@/components/marketing/packages-preview";
import { ServicesPreview } from "@/components/marketing/services-preview";
import { Testimonials } from "@/components/marketing/testimonials";
import { getCatalog } from "@/lib/api";

export default async function HomePage() {
  const catalog = await getCatalog();

  return (
    <>
      <Hero
        businessName={catalog.settings.business_name}
        tagline={catalog.settings.tagline}
      />
      <section className="bg-paper px-5 py-16 md:px-8 md:py-20">
        <div className="mx-auto max-w-content grid gap-8 md:grid-cols-[1fr_1.2fr] md:items-end">
          <p className="font-display text-3xl leading-snug text-ink md:text-4xl">
            A personal practice for people who want clarity without noise.
          </p>
          <p className="text-base leading-relaxed text-ink/65">
            Sessions are private, paced, and practical. You bring your birth details and the
            question that will not leave you alone — we work through the chart together and leave
            with something you can use.
          </p>
        </div>
      </section>
      <ServicesPreview services={catalog.services} />
      <PackagesPreview packages={catalog.packages} services={catalog.services} />
      <Testimonials items={catalog.testimonials} />
      <FaqTeaser />
    </>
  );
}
