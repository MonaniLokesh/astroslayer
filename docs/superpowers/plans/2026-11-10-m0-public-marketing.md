# M0 + Public Marketing UI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create `frontend/` and `backend/` with a FastAPI seed catalog API and a distinctive Next.js public marketing site.

**Architecture:** Backend serves in-memory seed catalog over `/api/v1/*`. Frontend App Router pages fetch that catalog (with local seed fallback), styled midnight indigo + warm gold per PRD §9.

**Tech Stack:** Python 3.12, FastAPI, Uvicorn, Pydantic v2, pydantic-settings; Next.js 15, TypeScript, Tailwind CSS, minimal shadcn-style primitives.

## Global Constraints

- Repo layout: only `frontend/` and `backend/` for app code (plus root README/docs).
- No database, auth, Razorpay, booking wizard, or admin in this plan.
- `price_inr` is integers in paise (₹1 = 100).
- Book CTAs link to `/contact`.
- Keep code lean — no empty dashboard trees, no unused payment libs.
- Design: midnight indigo, warm gold, Cormorant Garamond + clean sans, full-bleed hero, brand as hero signal.

## File map

```
.gitignore
README.md
backend/
  requirements.txt
  Dockerfile
  .env.example
  app/
    __init__.py
    main.py
    core/config.py
    core/errors.py
    data/seed.py
    schemas/public.py
    api/v1/public.py
frontend/
  package.json
  next.config.ts
  tsconfig.json
  postcss.config.mjs
  tailwind.config.ts
  .env.example
  app/globals.css
  app/layout.tsx
  app/(public)/page.tsx
  app/(public)/about/page.tsx
  app/(public)/services/page.tsx
  app/(public)/packages/page.tsx
  app/(public)/faq/page.tsx
  app/(public)/contact/page.tsx
  app/(legal)/terms/page.tsx
  app/(legal)/privacy/page.tsx
  app/(legal)/refund-policy/page.tsx
  app/(legal)/disclaimer/page.tsx
  components/layout/navbar.tsx
  components/layout/footer.tsx
  components/marketing/hero.tsx
  components/marketing/services-preview.tsx
  components/marketing/packages-preview.tsx
  components/marketing/testimonials.tsx
  components/marketing/faq-teaser.tsx
  lib/types.ts
  lib/seed.ts
  lib/api.ts
  lib/format.ts
```

---

### Task 1: Backend skeleton + seed catalog API

**Files:**
- Create: all `backend/` files listed above
- Create: root `.gitignore`
- Test: `curl` against running uvicorn

**Interfaces:**
- Produces: `GET /health` → `{ "status": "ok" }`
- Produces: `GET /api/v1/services` → `{ "services": Service[] }`
- Produces: `GET /api/v1/packages` → `{ "packages": Package[] }`
- Produces: `GET /api/v1/testimonials` → `{ "testimonials": Testimonial[] }`
- Produces: `GET /api/v1/settings/public` → `PublicSettings`

- [ ] **Step 1: Create backend package and seed**

Create `backend/app/data/seed.py` with 3 services, 2 packages, 3 testimonials, public settings. Services use slugs `birth-chart`, `career`, `compatibility`. Prices in paise (e.g. 249900 = ₹2,499).

- [ ] **Step 2: Create Pydantic schemas, config, errors, public router, main**

`Settings` via pydantic-settings: `app_env`, `frontend_origin` (default `http://localhost:3000`). CORS allow that origin. Mount public router at `/api/v1`. Error handler returns `{ "error": { "code", "message" } }`.

- [ ] **Step 3: Add requirements.txt, Dockerfile, .env.example, root .gitignore**

Pin: `fastapi`, `uvicorn[standard]`, `pydantic`, `pydantic-settings`.

- [ ] **Step 4: Run and verify**

```bash
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
curl -s http://localhost:8000/health
curl -s http://localhost:8000/api/v1/services
```

Expected: `{"status":"ok"}` and a services list with 3 items.

- [ ] **Step 5: Commit**

```bash
git add .gitignore backend/
git commit -m "feat(backend): FastAPI skeleton with seed catalog API"
```

---

### Task 2: Frontend scaffold, theme, layout

**Files:**
- Create: Next.js app config, `globals.css`, `layout.tsx`, navbar, footer, `lib/*`

**Interfaces:**
- Consumes: backend catalog JSON shapes from Task 1
- Produces: `getCatalog()` returning services/packages/testimonials/settings with seed fallback
- Produces: `formatInr(paise: number): string`

- [ ] **Step 1: Scaffold Next.js 15 + Tailwind in `frontend/`**

Use `create-next-app` with TypeScript, App Router, Tailwind, no src dir, eslint. Add `.env.example` with `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1` and `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.

- [ ] **Step 2: Theme + fonts**

CSS variables: `--ink` midnight, `--gold` warm gold, `--paper` off-white, `--mist`. Import Cormorant Garamond + Source Sans 3 via `next/font/google`. Atmosphere: radial gradients + subtle SVG chart-wheel background on hero, not flat solid.

- [ ] **Step 3: lib + layout chrome**

`types.ts`, `seed.ts` (mirror backend seed), `api.ts` (`getCatalog` with try/catch fallback), `format.ts`. Navbar (brand + links + Book CTA), Footer (legal links + WhatsApp).

- [ ] **Step 4: Verify `npm run dev` loads empty shell with nav/footer**

- [ ] **Step 5: Commit**

```bash
git add frontend/
git commit -m "feat(frontend): Next.js scaffold with theme and layout"
```

---

### Task 3: Public marketing pages

**Files:**
- Create: all `(public)` and `(legal)` pages + marketing components

- [ ] **Step 1: Home** — Hero (brand dominant, one headline, one line, Book CTA), then intro, services preview, packages preview, testimonials, FAQ teaser. 2–3 CSS/JS subtle motions (fade-up on hero, soft underline on nav, section fade-in).

- [ ] **Step 2: About, Services, Packages, FAQ, Contact** — one job per section; services/packages show INR via `formatInr`; Book → `/contact`.

- [ ] **Step 3: Legal placeholders** — short draft text + “must be reviewed by the astrologer” note.

- [ ] **Step 4: Visual check at mobile width; fix spacing/contrast**

- [ ] **Step 5: Commit**

```bash
git add frontend/
git commit -m "feat(frontend): public marketing pages with seed catalog"
```

---

### Task 4: README + smoke verification

**Files:**
- Modify: `README.md`

- [ ] **Step 1: Write run instructions for both apps**

- [ ] **Step 2: Smoke test both apps together**

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: how to run frontend and backend"
```

---

## Spec coverage checklist

| Spec requirement | Task |
|---|---|
| `frontend/` + `backend/` monorepo | 1, 2 |
| FastAPI /health + public catalog | 1 |
| Seed fallback on frontend | 2 |
| Home/About/Services/Packages/FAQ/Contact/Legal | 3 |
| Midnight indigo + gold UI, brand hero | 2, 3 |
| Lean — no auth/booking/DB | all |
| README run instructions | 4 |
