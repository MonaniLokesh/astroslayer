import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCatalog } from "@/lib/catalog";

type Props = { params: Promise<{ serviceSlug: string }> };

const BookingWizard = dynamic(
  () =>
    import("@/components/booking/booking-wizard").then((mod) => mod.BookingWizard),
  {
    loading: () => (
      <div className="mx-auto flex min-h-[28rem] max-w-3xl items-center justify-center px-5 py-16 text-sm text-muted-foreground md:px-8">
        Loading booking…
      </div>
    ),
  },
);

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
