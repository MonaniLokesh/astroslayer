import type { Metadata } from "next";
import { PageHeader } from "@/components/marketing/page-header";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about booking, payments, and sessions.",
};

const faqs = [
  {
    q: "Do I need an exact birth time?",
    a: "Exact time helps. If you do not know it, we still work with the chart and note where certainty is lower.",
  },
  {
    q: "How do I pay?",
    a: "Online via Razorpay (UPI, cards, netbanking). Online checkout arrives in a later release — for now, enquire on Contact.",
  },
  {
    q: "What is your cancellation policy?",
    a: "Cancel or reschedule up to 12 hours before the session. Later cancellations are generally non-refundable.",
  },
  {
    q: "Is this a guarantee of outcomes?",
    a: "No. Consultations are guidance and interpretation, not predictions with guaranteed results. See the disclaimer.",
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader eyebrow="FAQ" title="Answers before you book" />
      <section className="mx-auto max-w-content px-5 py-16 md:px-8 md:py-20">
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {faqs.map((item) => (
            <li key={item.q} className="grid gap-3 py-8 md:grid-cols-[1fr_1.5fr]">
              <h2 className="font-medium text-ink">{item.q}</h2>
              <p className="text-sm leading-relaxed text-ink/65">{item.a}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
