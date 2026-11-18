import { CtaBand } from "@/components/marketing/cta-band";
import { FaqTeaser } from "@/components/marketing/faq-teaser";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { MatchFinder } from "@/components/marketing/match-finder";
import { PackagesPreview } from "@/components/marketing/packages-preview";
import { ServicesPreview } from "@/components/marketing/services-preview";
import { StatsBand } from "@/components/marketing/stats-band";
import { Testimonials } from "@/components/marketing/testimonials";
import { ZodiacExplorer } from "@/components/marketing/zodiac-explorer";
import { getCatalog } from "@/lib/catalog";

export default async function HomePage() {
  const catalog = await getCatalog();

  return (
    <>
      <Hero businessName={catalog.settings.business_name} tagline={catalog.settings.tagline} />
      <MatchFinder services={catalog.services} packages={catalog.packages} />
      <StatsBand />
      <ServicesPreview services={catalog.services} />
      <ZodiacExplorer />
      <HowItWorks />
      <PackagesPreview packages={catalog.packages} services={catalog.services} />
      <Testimonials items={catalog.testimonials} />
      <FaqTeaser />
      <CtaBand />
    </>
  );
}
