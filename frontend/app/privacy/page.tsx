import type { Metadata } from "next";
import { LegalShell } from "@/components/marketing/legal-shell";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy">
      <p>
        Birth details and questions are personal data. They are collected with consent for
        consultation delivery, stored securely, and never sold. You may request access or deletion
        consistent with applicable privacy law (including India&apos;s DPDP Act expectations).
      </p>
    </LegalShell>
  );
}
