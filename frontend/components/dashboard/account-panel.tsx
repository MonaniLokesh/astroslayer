import type { NatalProfile, Profile } from "@/lib/api";

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function formatBirthTime(value?: string | null): string {
  if (!value || !/^\d{2}:\d{2}/.test(value)) return "—";
  const [hRaw, mRaw] = value.slice(0, 5).split(":").map(Number);
  if (Number.isNaN(hRaw) || Number.isNaN(mRaw)) return "—";
  const period = hRaw >= 12 ? "PM" : "AM";
  const hour12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
  return `${hour12}:${String(mRaw).padStart(2, "0")} ${period}`;
}

function formatBirthDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(`${value}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-border/80 pt-3 first:border-t-0 first:pt-0">
      <dt className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm text-foreground">{value}</dd>
    </div>
  );
}

export function AccountPanel({
  profile,
  natal,
}: {
  profile: Profile;
  natal?: NatalProfile | null;
}) {
  const name = profile.full_name?.trim() || "—";
  return (
    <div className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur md:p-8">
      <div className="flex flex-wrap items-center gap-5">
        <div
          aria-hidden
          className="flex size-16 shrink-0 items-center justify-center rounded-full border border-primary/30 bg-primary/10 font-display text-xl text-primary"
        >
          {initialsFromName(name === "—" ? "" : name)}
        </div>
        <p className="min-w-0 font-display text-2xl text-foreground md:text-3xl">{name}</p>
      </div>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <Row label="Name" value={name} />
        <Row label="Email" value={profile.email?.trim() || "—"} />
        <Row label="Phone" value={profile.phone?.trim() || "—"} />
        <Row label="Timezone" value={profile.timezone || "—"} />
        <Row label="Birth name" value={natal?.birth_name?.trim() || "—"} />
        <Row label="Birth date" value={formatBirthDate(natal?.birth_date)} />
        <Row label="Birth time" value={formatBirthTime(natal?.birth_time)} />
        <Row label="Birth place" value={natal?.birth_place?.trim() || "—"} />
      </dl>
    </div>
  );
}
