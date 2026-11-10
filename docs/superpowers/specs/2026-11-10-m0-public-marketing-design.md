# Design: M0 + Public Marketing UI

**Date:** 2026-11-10  
**Status:** Approved for planning  
**Scope choice:** Approach 1 — static public site + stub catalog API  
**Companions:** `PRD.md`, `TRD.md` (M0 + partial M2 public pages)

## Goal

Ship a lean monorepo (`frontend/`, `backend/`) with a distinctive calm/premium public marketing site and a FastAPI skeleton that serves seed catalog data. No auth, booking, payments, or database in this milestone.

## Architecture

```
Browser → Next.js (frontend/) → GET /api/v1/{services,packages,testimonials,settings/public}
                              ↘ local seed fallback if API unreachable
                FastAPI (backend/) → in-memory seed (no Postgres)
```

- Frontend: UI + SEO only. Book CTAs point to Contact (booking comes in later milestones).
- Backend: business-shaped public read APIs + `/health`. Prices stay server-defined even in seed form.
- Secrets: none in frontend except `NEXT_PUBLIC_*`.

## Frontend

**Stack:** Next.js 15 (App Router), TypeScript, Tailwind, shadcn/ui (minimal set).

**Pages**
| Route | Purpose |
|---|---|
| `/` | Brand hero, intro, services/packages preview, testimonials, FAQ teaser |
| `/about` | Story, experience, specialisations, languages |
| `/services` | Full list: duration, price, Book CTA |
| `/packages` | Bundles with savings vs individual |
| `/faq` | FAQ |
| `/contact` | WhatsApp + email |
| `/terms`, `/privacy`, `/refund-policy`, `/disclaimer` | Legal placeholders |

**Layout:** shared navbar + footer; theme tokens from PRD §9 (midnight indigo, warm gold, off-white sections). Serif display (Cormorant Garamond) + clean sans body. Subtle chart-wheel motif; full-bleed hero with brand as the hero signal; one headline, one supporting line, one CTA. 2–3 subtle motions only.

**Data:** typed fetch to `NEXT_PUBLIC_API_URL`; on failure use `lib/seed.ts` so pages never blank.

**Out of scope:** login, `/dashboard`, `/admin`, booking wizard, Razorpay script.

## Backend

**Stack:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, pydantic-settings. No SQLAlchemy/Alembic yet.

**Endpoints**
- `GET /health`
- `GET /api/v1/services`
- `GET /api/v1/packages`
- `GET /api/v1/testimonials`
- `GET /api/v1/settings/public`

**Files (lean):** `main.py`, `core/config.py`, `core/errors.py`, `api/v1/public.py`, `data/seed.py`, `requirements.txt`, `Dockerfile`, `.env.example`.

**Seed content:** 3 services, 1–2 packages, 3 testimonials, public settings (business name, WhatsApp, timezone). Amounts in paise (`price_inr`).

## Error handling

- Backend: consistent `{ "error": { "code", "message" } }` for unexpected failures; catalog routes return 200 with seed.
- Frontend: API failure → local seed; never block render of marketing pages.
- CORS: allow `FRONTEND_ORIGIN` only.

## Testing (this milestone)

Manual only: both apps start; `/health` OK; public pages render at mobile width; catalog JSON matches UI. Automated tests deferred to later milestones.

## Explicit non-goals

Database, JWT auth, slots, bookings, Razorpay, Resend, APScheduler, admin UI, packages purchase flow.

## Success criteria

- [ ] `frontend/` and `backend/` exist at repo root with run instructions in `README.md`
- [ ] Unique, mobile-first public UI matching the calm indigo/gold direction
- [ ] Catalog endpoints return seed data; frontend displays it (or fallback)
- [ ] No unnecessary scaffolding (no empty dashboard trees, no unused payment libs)
