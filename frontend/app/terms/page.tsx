import type { Metadata } from "next";
import { LegalShell } from "@/components/marketing/legal-shell";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service">
      <p>
        By booking a consultation you agree that sessions are advisory, appointments are held for
        the reserved duration, and fees are due as stated at checkout. Full terms will be completed
        by the practitioner before payment-gateway activation.
      </p>
    </LegalShell>
  );
}
