import type { Testimonial } from "@/lib/types";

export function Testimonials({ items }: { items: Testimonial[] }) {
  return (
    <section className="bg-paper px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-content">
        <p className="text-xs uppercase tracking-[0.22em] text-gold">Words from clients</p>
        <h2 className="mt-3 font-display text-4xl text-ink md:text-5xl">Trusted quietly</h2>
        <ul className="mt-12 grid gap-10 md:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <blockquote className="font-display text-xl leading-snug text-ink/85 md:text-2xl">
                “{item.text}”
              </blockquote>
              <p className="mt-5 text-sm text-ink/50">
                {item.name} · {item.location}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
