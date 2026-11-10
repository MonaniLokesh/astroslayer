import type { Metadata } from "next";
import { LegalShell } from "@/components/marketing/legal-shell";

export const metadata: Metadata = { title: "Refund & Cancellation" };

export default function RefundPolicyPage() {
  return (
    <LegalShell title="Refund & Cancellation Policy">
      <p>
        Clients may cancel or reschedule up to 12 hours before the session start for a refund or
        free move (subject to availability). Later cancellations and no-shows are generally
        non-refundable. Admin-initiated cancellations receive a full refund or free reschedule.
      </p>
    </LegalShell>
  );
}
