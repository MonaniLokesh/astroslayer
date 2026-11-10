import Link from "next/link";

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
];

export function FaqTeaser() {
  return (
    <section className="border-t border-ink/10 bg-paper px-5 py-20 md:px-8 md:py-24">
      <div className="mx-auto max-w-content">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl text-ink">Common questions</h2>
          <Link href="/faq" className="text-sm text-ink/60 hover:text-ink">
            Full FAQ →
          </Link>
        </div>
        <ul className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
          {teasers.map((item) => (
            <li key={item.q} className="grid gap-2 py-6 md:grid-cols-[1fr_1.4fr]">
              <p className="font-medium text-ink">{item.q}</p>
              <p className="text-sm leading-relaxed text-ink/65">{item.a}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
