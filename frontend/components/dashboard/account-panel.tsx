import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/api";

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-border/80 pt-3 first:border-t-0 first:pt-0">
      <dt className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm text-foreground">{value}</dd>
    </div>
  );
}

export function AccountPanel({ profile }: { profile: Profile }) {
  const name = profile.full_name?.trim() || "—";
  return (
    <div className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur md:p-8">
      <div className="flex flex-wrap items-start gap-5">
        <div
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-display text-xl text-primary"
        >
          {initialsFromName(name === "—" ? "" : name)}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-display text-2xl text-foreground md:text-3xl">{name}</p>
          <Badge variant="secondary" className="mt-2 capitalize">
            {profile.role}
          </Badge>
        </div>
      </div>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <Row label="Name" value={name} />
        <Row label="Email" value={profile.email?.trim() || "—"} />
        <Row label="Phone" value={profile.phone?.trim() || "—"} />
        <Row label="Timezone" value={profile.timezone || "—"} />
      </dl>
    </div>
  );
}
