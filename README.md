# AstroSlayer

Personal astrologer consultation website — `frontend/` (Next.js) + `backend/` (FastAPI).

Docs: `PRD.md`, `TRD.md`, `UI_UX.md`.  
**Current:** Public UI + auth scaffolding + **calendar booking + Razorpay pay** (`/book/[slug]`).

## Run locally

### 1. Supabase (required for login)

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → Providers:** enable Google and Email (magic link).
3. **Authentication → URL configuration:** add  
   `http://localhost:3000/auth/callback`  
   (and your production callback later).
4. Copy Project URL, anon key, and JWT secret (Settings → API).
5. Copy the Postgres connection string (Settings → Database). Prefer direct `5432` or session pooler; if using transaction pooler `:6543`, the backend already disables asyncpg statement cache.

### 2. Backend (port 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# fill DATABASE_URL, SUPABASE_URL, SUPABASE_JWT_SECRET, FRONTEND_ORIGIN
# fill RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (test mode), optional WEBHOOK_SECRET

alembic upgrade head
python -m app.scripts.seed_catalog
uvicorn app.main:app --reload --port 8000
```

- Health: http://localhost:8000/health  
- Book UI: http://localhost:3000/book/birth-chart  
- Slots: `GET /api/v1/slots?service_id=birth-chart&from=YYYY-MM-DD&to=YYYY-MM-DD`

**First admin** (SQL editor in Supabase):

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

### 3. Frontend (port 3000)

```bash
cd frontend
cp .env.example .env.local
# fill NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_API_URL
npm install
npm run dev
```

Open http://localhost:3000 — Sign in → complete profile → `/dashboard`.

Public pages still work with seed data if the API/DB is down.

## Phase 1 roadmap

| Milestone | Status |
|---|---|
| M0 + marketing UI | Done |
| M1 Auth + DB | Done (fill Supabase secrets in `.env`) |
| M3/M4 Slots + booking + Razorpay | Done (add Razorpay test keys) |
| M5 Client + admin dashboards | Next |

## Stack

| App | Stack |
|---|---|
| `frontend/` | Next.js 15, TypeScript, Tailwind, Supabase Auth |
| `backend/` | Python, FastAPI, SQLAlchemy async, Alembic, PyJWT |
| Platform | Supabase (Auth + Postgres), Razorpay (M4) |
