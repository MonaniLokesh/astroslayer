import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { getCatalog } from "@/lib/api";

type Props = { params: Promise<{ serviceSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { serviceSlug } = await params;
  const catalog = await getCatalog();
  const service = catalog.services.find((s) => s.slug === serviceSlug);
  return {
    title: service ? `Book ${service.name}` : "Book",
  };
}

export default async function BookServicePage({ params }: Props) {
  const { serviceSlug } = await params;
  const catalog = await getCatalog();
  const service = catalog.services.find((s) => s.slug === serviceSlug);
  if (!service) notFound();

  return (
    <>
      <BookingWizard service={service} />
      <p className="mx-auto max-w-3xl px-5 pb-16 text-center text-sm text-muted-foreground md:px-8">
        Need help first?{" "}
        <Link href="/contact" className="text-primary underline-offset-4 hover:underline">
          Contact us
        </Link>
      </p>
    </>
  );
}
