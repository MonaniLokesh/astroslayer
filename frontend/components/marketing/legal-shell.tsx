import { PageHeader } from "./page-header";

export function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title={title}
        description="Draft placeholder — review and approve with legal counsel before launch."
      />
      <article className="mx-auto max-w-3xl space-y-4 px-5 py-16 text-base leading-relaxed text-muted-foreground md:px-8 md:py-20">
        {children}
      </article>
    </>
  );
}
