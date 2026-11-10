import { Quote, Star } from "lucide-react";
import { Marquee } from "@/components/motion/marquee";
import type { Testimonial } from "@/lib/types";
import { SectionHeading } from "./section-heading";

function TestimonialCard({ item }: { item: Testimonial }) {
  return (
    <figure className="flex w-[320px] shrink-0 flex-col rounded-2xl border bg-card/60 p-6 backdrop-blur transition-colors hover:border-primary/40 md:w-[380px]">
      <div className="flex items-center justify-between">
        <div className="flex gap-0.5 text-primary">
          {Array.from({ length: item.rating }).map((_, i) => (
            <Star key={i} className="size-3.5 fill-current" />
          ))}
        </div>
        <Quote className="size-5 text-primary/30" />
      </div>
      <blockquote className="mt-4 flex-1 font-display text-lg leading-snug text-foreground/90">
        “{item.text}”
      </blockquote>
      <figcaption className="mt-5 flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary/40 to-primary/10 font-display text-sm">
          {item.name.charAt(0)}
        </span>
        <span className="text-sm">
          <span className="block text-foreground">{item.name}</span>
          <span className="block text-xs text-muted-foreground">{item.location}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  const loop = items.length < 5 ? [...items, ...items] : items;
  return (
    <section className="overflow-hidden py-24 md:py-32">
      <div className="px-5 md:px-8">
        <SectionHeading
          eyebrow="Words from clients"
          title="Trusted quietly"
          description="Hover to pause."
          align="center"
        />
      </div>
      <div className="mt-14 space-y-6">
        <Marquee>
          {loop.map((item, i) => (
            <TestimonialCard key={`${item.id}-${i}`} item={item} />
          ))}
        </Marquee>
        <Marquee reverse className="hidden md:flex">
          {[...loop].reverse().map((item, i) => (
            <TestimonialCard key={`${item.id}-r-${i}`} item={item} />
          ))}
        </Marquee>
      </div>
    </section>
  );
}
