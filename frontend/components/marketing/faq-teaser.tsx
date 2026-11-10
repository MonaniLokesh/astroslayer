import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FaqList } from "./faq-list";
import { SectionHeading } from "./section-heading";

const teasers = [
  {
    q: "How do consultations happen?",
    a: "Phone, Google Meet, or WhatsApp video — you choose when booking.",
  },
  {
    q: "What should I prepare?",
    a: "Birth date, place, and approximate time if you know it, plus the question on your mind.",
  },
  {
    q: "Can I cancel or reschedule?",
    a: "Yes, up to 12 hours before your session. Details are in the refund policy.",
  },
  {
    q: "Is this a guarantee of outcomes?",
    a: "No. Consultations are guidance and interpretation, not promises. You leave with perspective and practical steps.",
  },
];

export function FaqTeaser() {
  return (
    <section className="px-5 py-24 md:px-8 md:py-32">
      <div className="mx-auto grid max-w-content gap-12 md:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading
            eyebrow="FAQ"
            title="Common questions"
            description="Still unsure? Send a message on WhatsApp or email."
          />
          <Reveal delay={0.1}>
            <Button asChild variant="secondary" className="mt-8 rounded-full">
              <Link href="/faq">Read the full FAQ</Link>
            </Button>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <FaqList items={teasers} />
        </Reveal>
      </div>
    </section>
  );
}
