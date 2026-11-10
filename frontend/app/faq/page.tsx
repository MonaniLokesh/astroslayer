import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/marketing/cta-band";
import { FaqList } from "@/components/marketing/faq-list";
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
    q: "How do consultations happen?",
    a: "Phone, Google Meet, or WhatsApp video — you choose when booking.",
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
    q: "How do packages work?",
    a: "Buy a bundle once and book each session when you are ready, within the package validity window (usually 90 days).",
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
      <section className="mx-auto max-w-3xl px-5 py-20 md:px-8 md:py-24">
        <Reveal>
          <FaqList items={faqs} />
        </Reveal>
      </section>
      <CtaBand />
    </>
  );
}
