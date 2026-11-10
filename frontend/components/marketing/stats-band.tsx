import { NumberTicker } from "@/components/motion/number-ticker";
import { Reveal } from "@/components/motion/reveal";

const STATS = [
  { value: 12, suffix: "+", label: "Years of practice" },
  { value: 2000, suffix: "+", label: "Sessions held" },
  { value: 3, suffix: "", label: "Ways to meet" },
  { value: 2, suffix: "", label: "Languages · EN / HI" },
];

export function StatsBand() {
  return (
    <section className="border-y bg-card/30 px-5 py-14 md:px-8">
      <Reveal className="mx-auto grid max-w-content grid-cols-2 gap-8 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="text-center">
            <p className="font-display text-4xl text-foreground md:text-5xl">
              <NumberTicker value={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </Reveal>
    </section>
  );
}
