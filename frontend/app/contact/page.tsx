import type { Metadata } from "next";
import { PageHeader } from "@/components/marketing/page-header";
import { getCatalog } from "@/lib/api";
import { whatsappHref } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description: "Reach AstroSlayer by WhatsApp or email to book a consultation.",
};

export default async function ContactPage() {
  const { settings } = await getCatalog();

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Start a conversation"
        description="Online slot booking ships next. For now, message to reserve a time."
      />
      <section className="mx-auto max-w-content px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-10 md:grid-cols-2">
          <a
            href={whatsappHref(settings.whatsapp_number, "Hi — I'd like to book a consultation.")}
            target="_blank"
            rel="noreferrer"
            className="border border-ink/10 bg-mist/50 p-8 transition hover:border-gold/50"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-gold">WhatsApp</p>
            <p className="mt-3 font-display text-3xl text-ink">{settings.whatsapp_number}</p>
            <p className="mt-3 text-sm text-ink/60">Usually the fastest way to lock a slot.</p>
          </a>
          <a
            href={`mailto:${settings.email}`}
            className="border border-ink/10 bg-mist/50 p-8 transition hover:border-gold/50"
          >
            <p className="text-xs uppercase tracking-[0.2em] text-gold">Email</p>
            <p className="mt-3 font-display text-3xl text-ink break-all">{settings.email}</p>
            <p className="mt-3 text-sm text-ink/60">Include preferred dates and your timezone.</p>
          </a>
        </div>
        <p className="mt-10 text-sm text-ink/50">
          Working hours follow {settings.timezone}. Secure online payment comes with the full
          booking flow.
        </p>
      </section>
    </>
  );
}
