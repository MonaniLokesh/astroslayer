import Link from "next/link";
import { Mail, MessageCircle, Sparkles } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { whatsappHref } from "@/lib/format";
import type { PublicSettings } from "@/lib/types";

const explore = [
  { href: "/services", label: "Services" },
  { href: "/packages", label: "Packages" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

const legal = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refunds" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function Footer({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="relative overflow-hidden border-t">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[70%] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-content gap-12 px-5 py-16 md:grid-cols-[1.5fr_1fr_1fr] md:px-8">
        <div>
          <p className="flex items-center gap-2 font-display text-3xl">
            <Sparkles className="size-5 text-primary" />
            {settings.business_name}
          </p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">{settings.tagline}</p>
          <div className="mt-6 flex gap-2">
            <a
              href={whatsappHref(settings.whatsapp_number, "Hi — I'd like to book a consultation.")}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className="flex size-10 items-center justify-center rounded-full border text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/55 hover:text-primary hover:shadow-[0_0_22px_-4px_rgba(201,160,102,0.65)]"
            >
              <MessageCircle className="size-4" />
            </a>
            <a
              href={`mailto:${settings.email}`}
              aria-label="Email"
              className="flex size-10 items-center justify-center rounded-full border text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-primary/55 hover:text-primary hover:shadow-[0_0_22px_-4px_rgba(201,160,102,0.65)]"
            >
              <Mail className="size-4" />
            </a>
          </div>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-primary">Explore</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {explore.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted-foreground transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-primary">Reach out</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <a href={`mailto:${settings.email}`} className="break-all transition-colors hover:text-foreground">
                {settings.email}
              </a>
            </li>
            <li>{settings.whatsapp_number}</li>
            <li>Hours follow {settings.timezone}</li>
          </ul>
        </div>
      </div>
      <Separator />
      <div className="relative mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-muted-foreground md:px-8">
        <p>
          © {new Date().getFullYear()} {settings.business_name}. Guidance, not guarantees.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {legal.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="transition-colors hover:text-foreground">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
