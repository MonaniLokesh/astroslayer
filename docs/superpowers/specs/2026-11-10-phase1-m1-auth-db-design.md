# Design: Phase 1 — M1 Auth & Database

**Date:** 2026-11-10  
**Status:** Approved  
**UI:** Preserve Observatory dusk (`UI_UX.md`); do not regress public marketing.  
**Companions:** `PRD.md`, `TRD.md` (M1), later M3→M4→M5

## Goal

Add Supabase Auth + Postgres schema so users can sign in and the backend can identify them. Public UI stays; `/dashboard` and `/admin` are gated stubs until M5.

## Phase 1 order (after M1)

1. **M1** — schema, JWT, `/me`, login UI (this spec)  
2. **M3** — slots + availability + booking steps 1–2  
3. **M4** — booking hold + **Razorpay** (UPI QR, UPI, cards via Standard Checkout) + webhook + emails  
4. **M5** — client + admin dashboards  

**Payments decision:** Razorpay Standard Checkout for UPI / UPI QR / cards. Webhook is source of truth. Implemented in M4, not M1.

## M1 architecture

```
Browser → Supabase Auth (Google OAuth + email magic link)
       → session → Bearer access_token on API calls
FastAPI → verify JWT → load profiles → GET/PATCH /me
Postgres (Supabase) ← SQLAlchemy async + Alembic (full TRD §5 schema in one migration)
```

- RLS enabled on all tables with **no** public policies; only the backend connection reads/writes.
- Frontend never talks to Postgres directly.
- First admin: manual SQL `update profiles set role = 'admin' where email = '...'`.

## Backend deliverables

- `requirements.txt`: add sqlalchemy[asyncio], asyncpg, alembic, PyJWT, httpx (as needed)
- `core/db.py`, `core/security.py` (`get_current_user`, `require_admin`)
- Alembic migration matching TRD §5 (enums, profiles, catalog, availability, bookings, payments, testimonials, RLS)
- SQLAlchemy models mirroring schema
- Seed: 3 services, weekday availability, settings, optional testimonials
- `GET /me`, `PATCH /me` (name, phone, timezone)
- Env: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_JWT_SECRET`, existing `FRONTEND_ORIGIN`

## Frontend deliverables

- `@supabase/ssr` + `@supabase/supabase-js`
- `/login` — Google + magic link (match dusk UI)
- `/auth/callback` route
- `/complete-profile` when `full_name` or `phone` missing
- `middleware.ts` — refresh session; protect `/dashboard/*`, `/admin/*`
- Placeholder `/dashboard` and `/admin` pages (styled, “coming soon” is fine)
- `lib/api.ts` — attach Bearer token; typed helpers for `/me`
- Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Out of scope (M1)

Slots, bookings API, Razorpay, Resend, APScheduler, real admin CRUD, package purchase.

## Success criteria

- [ ] Migration applies on Supabase Postgres
- [ ] Sign in with Google and/or magic link works locally
- [ ] Profile completion captures name + phone
- [ ] `GET /me` returns authenticated profile; unauthenticated → 401
- [ ] Unauthenticated visit to `/dashboard` redirects to login
- [ ] Public marketing pages still match `UI_UX.md`
