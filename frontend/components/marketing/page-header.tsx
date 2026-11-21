import { AmbientSky } from "@/components/motion/ambient-sky";
import { Reveal } from "@/components/motion/reveal";

export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="relative overflow-hidden border-b px-5 pb-16 pt-36 md:px-8 md:pb-20 md:pt-44">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 70% at 80% 0%, rgba(201,160,102,0.2), transparent 60%), linear-gradient(180deg, #ebe6dc, hsl(40 22% 89%))",
        }}
      />
      <AmbientSky density={0.00032} />
      <Reveal className="relative z-10 mx-auto max-w-content">
        {eyebrow ? <p className="text-xs uppercase tracking-[0.22em] text-primary">{eyebrow}</p> : null}
        <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[1.05] md:text-7xl">{title}</h1>
        {description ? (
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </Reveal>
    </header>
  );
}
