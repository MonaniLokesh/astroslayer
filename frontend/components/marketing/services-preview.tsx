import Link from "next/link";
import { formatInr } from "@/lib/format";
import type { Service } from "@/lib/types";

export function ServicesPreview({ services }: { services: Service[] }) {
  return (
    <section className="section-reveal bg-paper px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto max-w-content">
        <p className="text-xs uppercase tracking-[0.22em] text-gold">Services</p>
        <h2 className="mt-3 max-w-lg font-display text-4xl leading-tight text-ink md:text-5xl">
          Readings shaped around your question
        </h2>
        <ul className="mt-12 divide-y divide-ink/10 border-y border-ink/10">
          {services.map((service) => (
            <li
              key={service.id}
              className="grid gap-3 py-7 md:grid-cols-[1.4fr_1fr_auto] md:items-end"
            >
              <div>
                <h3 className="font-display text-2xl text-ink">{service.name}</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/65">
                  {service.description}
                </p>
              </div>
              <p className="text-sm text-ink/55">
                {service.duration_min} min · {formatInr(service.price_inr)}
              </p>
              <Link
                href="/contact"
                className="text-sm font-medium text-ink underline decoration-gold underline-offset-4 hover:text-ink/70"
              >
                Book
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Link href="/services" className="text-sm text-ink/60 hover:text-ink">
            All services →
          </Link>
        </div>
      </div>
    </section>
  );
}
