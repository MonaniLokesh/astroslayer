import Link from "next/link";
import { whatsappHref } from "@/lib/format";
import type { PublicSettings } from "@/lib/types";

const legal = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refunds" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function Footer({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="border-t border-ink/10 bg-ink text-paper">
      <div className="mx-auto grid max-w-content gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div>
          <p className="font-display text-3xl tracking-wide">{settings.business_name}</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-paper/65">
            {settings.tagline}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-paper/75">
            <li>
              <Link href="/services" className="hover:text-paper">
                Services
              </Link>
            </li>
            <li>
              <Link href="/packages" className="hover:text-paper">
                Packages
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-paper">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-paper">
                Contact
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold">Reach out</p>
          <ul className="mt-4 space-y-2 text-sm text-paper/75">
            <li>
              <a href={`mailto:${settings.email}`} className="hover:text-paper">
                {settings.email}
              </a>
            </li>
            <li>
              <a
                href={whatsappHref(settings.whatsapp_number, "Hi — I'd like to book a consultation.")}
                className="hover:text-paper"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-xs text-paper/50">
            {legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-paper/80">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10 px-5 py-4 text-center text-xs text-paper/40 md:px-8">
        © {new Date().getFullYear()} {settings.business_name}. Guidance, not guarantees.
      </div>
    </footer>
  );
}
