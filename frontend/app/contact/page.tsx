import type { Metadata } from "next";
import { ContactActions } from "@/components/marketing/contact-actions";
import { PageHeader } from "@/components/marketing/page-header";
import { getCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach AstroSlayer by WhatsApp or email to book a consultation.",
};

type ContactSearchParams = {
  service?: string;
  package?: string;
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<ContactSearchParams>;
}) {
  const params = await searchParams;
  const catalog = await getCatalog();
  const service = catalog.services.find((s) => s.slug === params.service) ?? null;
  const pkg = params.package
    ? catalog.packages.find((p) => p.id === params.package) ?? null
    : null;

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Start a conversation"
        description={
          service
            ? `You chose ${pkg?.name ?? service.name}. Prefer to book online? Use calendar checkout — or message here.`
            : "Questions, packages, or WhatsApp. For timed sessions, use Book on any service."
        }
      />
      <ContactActions settings={catalog.settings} service={service} pkg={pkg} />
    </>
  );
}
