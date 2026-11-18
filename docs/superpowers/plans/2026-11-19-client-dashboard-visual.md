# Client Dashboard Visual Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `/dashboard` into an Observatory-dusk account hub with `PageHeader`, labeled profile panel, honest empty states, and Book / Sign out actions.

**Architecture:** Keep the existing client page (`getMe`, complete-profile redirect, sign-out). Compose UI with shared marketing/motion primitives (`PageHeader`, `Reveal`/`Stagger`, `Badge`, `Button`). No new APIs.

**Tech Stack:** Next.js App Router, React client component, Tailwind + shadcn tokens, `motion/react` via existing Reveal helpers.

## Global Constraints

- Visual/UX only — no fake bookings or credit counts
- Reuse dusk tokens and `PageHeader` starfield; no new purple/glow stack
- Incomplete profile (`!full_name || !phone`) still redirects to `/complete-profile`
- Book CTA stays `rounded-full` primary linking to `/book/birth-chart`
- No frontend unit-test harness exists; verify via TypeScript check / manual UI

## File map

| File | Responsibility |
|---|---|
| `frontend/app/dashboard/page.tsx` | Full page composition (modify) |
| `frontend/components/dashboard/account-panel.tsx` | Monogram + labeled profile rows + role badge (create) |
| `frontend/components/dashboard/empty-panel.tsx` | Reusable empty “coming next” panel (create) |
| `docs/superpowers/specs/2026-11-19-client-dashboard-visual-design.md` | Spec (already approved) |

### Task 1: Dashboard UI helpers

**Files:**
- Create: `frontend/components/dashboard/account-panel.tsx`
- Create: `frontend/components/dashboard/empty-panel.tsx`

**Interfaces:**
- Consumes: `Profile` from `@/lib/api`; `Badge` from `@/components/ui/badge`
- Produces:
  - `function initialsFromName(name: string): string`
  - `function AccountPanel({ profile }: { profile: Profile }): JSX.Element`
  - `function EmptyPanel({ title, body, action? }: { title: string; body: string; action?: React.ReactNode }): JSX.Element`

- [ ] **Step 1: Add `account-panel.tsx`**

```tsx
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
```

- [ ] **Step 2: Add `empty-panel.tsx`**

```tsx
export function EmptyPanel({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-dashed border-border bg-card/40 p-6 md:p-7">
      <p className="text-xs uppercase tracking-[0.18em] text-primary">{title}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/components/dashboard/account-panel.tsx frontend/components/dashboard/empty-panel.tsx
git commit -m "feat(dashboard): add account and empty panel components"
```

### Task 2: Redesign dashboard page

**Files:**
- Modify: `frontend/app/dashboard/page.tsx`

**Interfaces:**
- Consumes: `AccountPanel`, `EmptyPanel`, `PageHeader`, `Reveal`, `Stagger`, `StaggerItem`, `Button`, `getMe`, `createClient`
- Produces: redesigned `/dashboard` route UI

- [ ] **Step 1: Replace page body** — keep auth/load/redirect/signOut logic; render:

  - Loading: centered muted “Loading your dashboard…”
  - Error: destructive message (existing copy OK)
  - Success:
    - `PageHeader` with eyebrow `Client dashboard`, title `Welcome back, {firstName}` (first token of `full_name`, else `Welcome back`), description about consultations / history arriving next
    - Content section `max-w-content` with `Reveal` account panel
    - `Stagger` grid of two `EmptyPanel`s: Upcoming sessions (with Book link) + Package credits
    - Actions row: Book primary + Sign out outline

- [ ] **Step 2: Typecheck**

Run: `cd frontend && npx tsc --noEmit`
Expected: exit 0

- [ ] **Step 3: Commit**

```bash
git add frontend/app/dashboard/page.tsx
git commit -m "feat(dashboard): polish client dashboard with header and empty states"
```

## Spec coverage

| Spec item | Task |
|---|---|
| PageHeader atmosphere | Task 2 |
| Labeled profile + monogram + role badge | Task 1 + 2 |
| Honest empty upcoming / credits | Task 1 + 2 |
| Book + Sign out | Task 2 |
| complete-profile redirect | Task 2 (preserve) |
| Mobile stack / desktop two-column | Task 2 grid |
