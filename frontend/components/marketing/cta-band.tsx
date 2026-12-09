import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { Reveal } from "@/components/motion/reveal";

export function CtaBand() {
  return (
    <section className="px-5 pb-24 md:px-8 md:pb-32">
      <Reveal className="relative mx-auto max-w-content overflow-hidden rounded-3xl border bg-gradient-to-br from-[#f5f1ea] via-[#ebe6dc] to-[#e8dfd0] px-6 py-16 text-center md:px-12 md:py-20">
        <AmbientSky density={0.00036} />
        <div className="relative z-10">
          <h2 className="mx-auto max-w-2xl font-display text-4xl leading-tight md:text-6xl">
            Your chart is already written. <span className="italic text-primary">Let’s read it.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Private, unhurried sessions with practical guidance you can act on.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="group rounded-full px-7">
              <Link href="/book/birth-chart">
                Book a session <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary" className="rounded-full">
              <Link href="/contact">Message on WhatsApp</Link>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
