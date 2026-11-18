# Client Dashboard Visual Upgrade

**Date:** 2026-11-19  
**Status:** Approved for planning  
**Approach:** A — Atmosphere + account hub  
**Scope:** Visual/UX polish of `/dashboard` stub only (no booking/payment APIs)

## Problem

The current client dashboard is a minimal stub: eyebrow + heading + a flat profile dump + two buttons. It does not match the Observatory dusk marketing UI (`PageHeader`, copper accent, Fraunces/Manrope, `Reveal` motion).

## Goals

- Make `/dashboard` feel like the rest of AstroSlayer (starfield header, dusk tokens, composed panels).
- Present the signed-in account clearly (name, email, phone, timezone, role).
- Leave honest empty states for upcoming sessions and package credits until M5/M6 wire them.
- Keep primary CTA: Book a session; secondary: Sign out.

## Non-goals

- Editable profile on this page (name/phone already required via `/complete-profile`).
- Real booking list, cancel/reschedule, receipts, or package balances.
- Booking details form polish (separate follow-up).
- Admin dashboard changes.

## Layout

1. **Header** — Reuse `PageHeader`:
   - Eyebrow: `Client dashboard`
   - Title: `Welcome back, {firstName}` (first token of `full_name`; fallback `Welcome back` if missing)
   - Description: short support line about consultations and that history/credits arrive next

2. **Account panel** — One composed card:
   - Circular monogram from initials (up to 2 letters from `full_name`)
   - Labeled rows: Name, Email, Phone, Timezone
   - Copper `Badge` for role (e.g. `Client`)
   - Loading and error states preserved (redirect to `/complete-profile` if name or phone missing)

3. **Coming next** — Two panels (side-by-side on `md+`, stacked on mobile):
   - **Upcoming sessions** — empty copy + link/button to book (e.g. `/book/birth-chart` or services)
   - **Package credits** — empty copy only (no fake numbers)

4. **Actions** — Book (primary `rounded-full`) + Sign out (outline `rounded-full`)

## Visual & motion

- Tokens: existing dusk CSS variables (`background`, `card`, `primary` copper, `border`, `muted-foreground`)
- Motion: `Reveal` / `Stagger` on content panels; starfield comes from `PageHeader`
- No stacked glow effects; no invented ratings or reply times
- Match existing card radius / border language used on Contact and marketing pages

## Components / files

| Change | Notes |
|---|---|
| `frontend/app/dashboard/page.tsx` | Redesign page composition; keep `getMe`, auth redirect, sign-out |
| Optional small helpers in same file or `components/dashboard/*` | Monogram, labeled row — only if page stays readable |

Reuse: `PageHeader`, `Button`, `Badge`, `Reveal`/`Stagger`, `Link`.

## Data

- Continue `getMe()` → `Profile` (`full_name`, `email`, `phone`, `timezone`, `role`).
- No new API endpoints.

## Acceptance

- [ ] Dashboard first viewport uses `PageHeader` atmosphere consistent with Contact/About
- [ ] Profile shows labeled Name, Email, Phone, Timezone + role badge + monogram
- [ ] Empty upcoming / credits panels are honest (no fake bookings or credit counts)
- [ ] Book + Sign out actions work as today
- [ ] Incomplete profile still redirects to `/complete-profile`
- [ ] Mobile: panels stack cleanly; desktop: two-column empty states
