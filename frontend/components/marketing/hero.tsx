import Link from "next/link";
import { ChartWheel } from "./chart-wheel";

export function Hero({
  businessName,
  tagline,
}: {
  businessName: string;
  tagline: string;
}) {
  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-ink text-paper">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 70% 35%, rgba(198,167,94,0.16), transparent 55%), radial-gradient(ellipse 70% 50% at 20% 80%, rgba(60,90,140,0.22), transparent 50%), linear-gradient(165deg, #0b1220 0%, #101a2e 45%, #0b1220 100%)",
        }}
      />
      <div className="pointer-events-none absolute -right-16 top-1/2 w-[min(88vw,520px)] -translate-y-1/2 text-gold/25 md:right-8 md:w-[560px]">
        <ChartWheel className="h-full w-full" />
      </div>

      <div className="relative mx-auto flex min-h-[100svh] max-w-content flex-col justify-end px-5 pb-16 pt-28 md:justify-center md:px-8 md:pb-24 md:pt-20">
        <p className="fade-up font-display text-[clamp(3.4rem,11vw,7.5rem)] leading-[0.9] tracking-tight text-paper">
          {businessName}
        </p>
        <h1 className="fade-up-delay mt-6 max-w-xl font-display text-2xl font-light leading-snug text-paper/90 md:text-3xl">
          Consultations with quiet depth
        </h1>
        <p className="fade-up-delay-2 mt-4 max-w-md text-base leading-relaxed text-paper/65 md:text-lg">
          {tagline}
        </p>
        <div className="fade-up-delay-2 mt-9 flex flex-wrap items-center gap-4">
          <Link
            href="/contact"
            className="rounded-sm bg-gold px-6 py-3 text-sm font-medium tracking-wide text-ink transition hover:bg-gold-bright"
          >
            Book a consultation
          </Link>
          <Link
            href="/services"
            className="text-sm tracking-wide text-paper/70 underline decoration-gold/40 underline-offset-4 transition hover:text-paper"
          >
            View services
          </Link>
        </div>
        <p className="fade-up-delay-2 mt-10 text-xs tracking-[0.18em] uppercase text-paper/40">
          Secure payment · Personal practice · Asia/Kolkata hours
        </p>
      </div>
    </section>
  );
}
