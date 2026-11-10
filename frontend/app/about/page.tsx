import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/marketing/page-header";

export const metadata: Metadata = {
  title: "About",
  description: "Meet the astrologer behind AstroSlayer — approach, experience, and languages.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Calm guidance, grounded in the chart"
        description="A single-practitioner practice — not a marketplace."
      />
      <section className="mx-auto max-w-content px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-12 md:grid-cols-[1fr_1.1fr]">
          <div className="aspect-[4/5] bg-gradient-to-br from-ink via-ink-soft to-[#1c2a44]" />
          <div className="space-y-6 text-base leading-relaxed text-ink/70">
            <p>
              AstroSlayer is built as a quiet room for serious questions — career timing,
              relationships, and the patterns you keep meeting in your chart.
            </p>
            <p>
              Readings stay practical: what the chart shows, what it does not guarantee, and what
              you can do next. No neon fear, no endless upsells.
            </p>
            <dl className="grid gap-5 border-t border-ink/10 pt-8 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-[0.18em] text-gold">Experience</dt>
                <dd className="mt-1 text-ink">12+ years consulting · 2,000+ sessions</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.18em] text-gold">Specialisations</dt>
                <dd className="mt-1 text-ink">
                  Natal charts, career timing, marriage & compatibility, remedies
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.18em] text-gold">Languages</dt>
                <dd className="mt-1 text-ink">English · Hindi</dd>
              </div>
            </dl>
            <Link
              href="/contact"
              className="inline-block rounded-sm bg-ink px-5 py-3 text-sm text-paper transition hover:bg-ink-soft"
            >
              Book a consultation
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
