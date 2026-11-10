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
    <header className="border-b border-ink/10 bg-ink px-5 pb-14 pt-28 text-paper md:px-8 md:pb-16 md:pt-32">
      <div className="mx-auto max-w-content">
        {eyebrow ? (
          <p className="text-xs uppercase tracking-[0.22em] text-gold">{eyebrow}</p>
        ) : null}
        <h1 className="mt-3 font-display text-4xl leading-tight md:text-6xl">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/65">{description}</p>
        ) : null}
      </div>
    </header>
  );
}
