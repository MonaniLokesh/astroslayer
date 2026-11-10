import type { Metadata } from "next";
import { LegalShell } from "@/components/marketing/legal-shell";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <LegalShell title="Disclaimer">
      <p>
        Astrology consultations provide interpretive guidance only. They are not medical, legal,
        financial, or psychological advice, and they do not guarantee outcomes. Decisions remain
        yours alone.
      </p>
    </LegalShell>
  );
}
