import Link from "next/link";
import { ArrowUpRight, Check, Clock, Mail, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/motion/spotlight-card";
import { formatInr, whatsappHref } from "@/lib/format";
import type { Package, PublicSettings, Service } from "@/lib/types";

export function ContactActions({
  settings,
  service,
  pkg,
}: {
  settings: PublicSettings;
  service?: Service | null;
  pkg?: Package | null;
}) {
  const message = [
    "Hi — I'd like to book a consultation.",
    service ? `Service: ${service.name}.` : null,
    pkg ? `Package: ${pkg.name}.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const mailtoSubject = service ? `Booking enquiry — ${service.name}` : "Booking enquiry";
  const mailtoBody = [
    "Hello,",
    "",
    "I'd like to book a consultation.",
    service ? `Preferred service: ${service.name}` : null,
    pkg ? `Preferred package: ${pkg.name}` : null,
    "Preferred dates:",
    "Timezone:",
    "",
    "Thank you.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  return (
    <section className="mx-auto max-w-content px-5 py-20 md:px-8 md:py-24">
      {service ? (
        <Reveal className="mb-12">
          <div className="border-glow animate-border-spin flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 md:p-7">
            <div>
              <Badge variant="outline" className="gap-1 border-primary/30 text-primary">
                <Check className="size-3" /> Your selection
              </Badge>
              <p className="mt-3 font-display text-3xl">{pkg ? pkg.name : service.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-3.5" />
                {pkg ? `${pkg.session_count} sessions · based on ${service.name}` : `${service.duration_min} minutes`}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-4xl text-primary">
                {formatInr(pkg ? pkg.price_inr : service.price_inr)}
              </p>
              <Link href="/#match" className="text-xs text-muted-foreground underline-offset-4 hover:underline">
                Change selection
              </Link>
              {!pkg ? (
                <div className="mt-3">
                  <Button asChild size="sm" className="rounded-full">
                    <Link href={`/book/${service.slug}`}>Book on calendar</Link>
                  </Button>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>
      ) : null}

      <Stagger className="grid gap-5 md:grid-cols-2">
        <StaggerItem>
          <a href={whatsappHref(settings.whatsapp_number, message)} target="_blank" rel="noreferrer" className="block h-full">
            <SpotlightCard className="h-full p-8 transition-transform duration-500 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                  <MessageCircle className="size-6" />
                </span>
                <Badge className="bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/15">Fastest</Badge>
              </div>
              <p className="mt-6 text-xs uppercase tracking-[0.2em] text-primary">WhatsApp</p>
              <p className="mt-2 font-display text-3xl">{settings.whatsapp_number}</p>
              <p className="mt-3 text-sm text-muted-foreground">
                {service ? "Opens with your selected session already named." : "Usually the fastest way to lock a slot."}
              </p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm text-foreground">
                Open chat <ArrowUpRight className="size-4" />
              </span>
            </SpotlightCard>
          </a>
        </StaggerItem>
        <StaggerItem>
          <a
            href={`mailto:${settings.email}?subject=${encodeURIComponent(mailtoSubject)}&body=${encodeURIComponent(mailtoBody)}`}
            className="block h-full"
          >
            <SpotlightCard className="h-full p-8 transition-transform duration-500 hover:-translate-y-1">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Mail className="size-6" />
              </span>
              <p className="mt-6 text-xs uppercase tracking-[0.2em] text-primary">Email</p>
              <p className="mt-2 break-all font-display text-3xl">{settings.email}</p>
              <p className="mt-3 text-sm text-muted-foreground">Include preferred dates and your timezone.</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm text-foreground">
                Write email <ArrowUpRight className="size-4" />
              </span>
            </SpotlightCard>
          </a>
        </StaggerItem>
      </Stagger>

      <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>Working hours follow {settings.timezone}. Secure online payment comes with the full booking flow.</p>
        {!service ? (
          <Button asChild variant="secondary" className="rounded-full">
            <Link href="/#match">Not sure which session? Try Match Finder</Link>
          </Button>
        ) : null}
      </Reveal>
    </section>
  );
}
