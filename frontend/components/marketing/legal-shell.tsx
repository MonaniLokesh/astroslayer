import { PageHeader } from "./page-header";

export function LegalShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title={title}
        description="Draft placeholder — review and approve with legal counsel before launch."
      />
      <article className="mx-auto max-w-3xl px-5 py-14 text-sm leading-relaxed text-ink/70 md:px-8 md:py-16">
        {children}
      </article>
    </>
  );
}
