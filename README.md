# AstroSlayer

Personal astrologer consultation website — `frontend/` (Next.js) + `backend/` (FastAPI).

Docs: `PRD.md`, `TRD.md`, `UI_UX.md`.  
**Current:** Public UI + auth scaffolding + **calendar booking + Razorpay pay** (`/book/[slug]`).

## Run locally

### 1. Database (Supabase Postgres only)

Auth is **app-owned** (FastAPI). Supabase is used as **Postgres**, not Supabase Auth.

1. Create a project at [supabase.com](https://supabase.com) (or use any Postgres).
2. Copy the Postgres connection string (Settings → Database). Prefer direct `5432` or session pooler; if using transaction pooler `:6543`, the backend already disables asyncpg statement cache.

### 2. Auth setup (Google + email/password + Resend)

1. Generate a long random `JWT_SECRET` for the backend.
2. **Resend** (verification + password reset for email/password signup):
   - Create an API key at [resend.com/api-keys](https://resend.com/api-keys) → `RESEND_API_KEY`
   - Set `EMAIL_FROM`:
     - **Quick test:** `onboarding@resend.dev` (Resend only delivers to the email on your Resend account)
     - **Anyone’s inbox:** add + verify a domain in Resend → Domains, then use e.g. `noreply@yourdomain.com`
   - Google login does **not** need Resend.
3. **Google OAuth** (for “Continue with Google”):
   - [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → Create **OAuth client ID** (Web application).
   - Authorized JavaScript origins: `http://localhost:3000`, `http://127.0.0.1:3000` (+ production origin).
   - Authorized redirect URIs (must match `API_PUBLIC_ORIGIN`):
     - `http://localhost:3000/api/v1/auth/google/callback`
     - `http://127.0.0.1:3000/api/v1/auth/google/callback` (if you use that host)
   - Paste Client ID / Secret into backend `.env` as `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`.
   - Keep `API_PUBLIC_ORIGIN` as the Next.js origin so OAuth cookies are set on the site host (Next rewrites `/api/v1` to FastAPI).

### 3. Backend (port 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# fill DATABASE_URL, JWT_SECRET, FRONTEND_ORIGIN, API_PUBLIC_ORIGIN
# fill GOOGLE_OAUTH_* and RESEND_API_KEY + EMAIL_FROM for Google + email auth
# fill RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (test mode), optional WEBHOOK_SECRET
# fill Google Calendar vars (see "Google Calendar setup" below)

alembic upgrade head
python -m app.scripts.seed_catalog
uvicorn app.main:app --reload --port 8000
```

- Health: http://localhost:8000/health (`auth: true` when `JWT_SECRET` is set; `google_calendar: true` when calendar env is set)
- Book UI: http://localhost:3000/book/birth-chart
- Slots: `GET /api/v1/slots?service_id=birth-chart&from=YYYY-MM-DD&to=YYYY-MM-DD` — busy times include Google Calendar FreeBusy
### Google Calendar setup

Slots still use DB open hours (`availability_rules`). **Busy times** come from your bookings **plus** Google Calendar FreeBusy. On payment confirm, the backend creates a Calendar event (and tries a Meet link when mode is `google_meet`).

**Required env (backend `.env`):**

| Variable | What it is |
|---|---|
| `GOOGLE_CALENDAR_ID` | Calendar ID to read/write (often your Gmail, or the ID from calendar settings) |
| `GOOGLE_SERVICE_ACCOUNT_FILE` | Path to the service-account JSON key file **or** |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Same JSON as one line (use one of FILE / JSON) |
| `GOOGLE_CALENDAR_IMPERSONATE_EMAIL` | Optional. Workspace user to impersonate (needed for reliable Meet links) |

**How to get them:**

1. [Google Cloud Console](https://console.cloud.google.com/) → create/select a project.
2. **APIs & Services → Library** → enable **Google Calendar API**.
3. **APIs & Services → Credentials → Create credentials → Service account**  
   - Name e.g. `astroslayer-calendar` → Create → skip optional roles → Done.
4. Open the service account → **Keys → Add key → Create new key → JSON** → download the file.  
   - Put it somewhere outside git (e.g. `backend/secrets/google-service-account.json`) and set `GOOGLE_SERVICE_ACCOUNT_FILE`.  
   - Note the `client_email` inside the JSON (`…@….iam.gserviceaccount.com`).
5. In [Google Calendar](https://calendar.google.com/) (the calendar you book against):  
   - **Settings → [calendar] → Share with specific people** → add the service account `client_email`  
   - Permission: **Make changes to events**  
   - Copy **Calendar ID** from **Integrate calendar** (email-looking id) → `GOOGLE_CALENDAR_ID`.
6. Restart the API. Block a time on that calendar → that slot should disappear from `/book/...`. After a paid booking, an event should appear on the calendar.

**Meet links:** Creating Google Meet via a raw service account often fails on personal Gmail. Options: (a) event is still created without Meet and you add a link manually, or (b) use Google Workspace + domain-wide delegation and set `GOOGLE_CALENDAR_IMPERSONATE_EMAIL` to the Workspace user who owns the calendar.

**Without these env vars:** booking keeps working; FreeBusy/write-back are skipped (DB busy only).

**First admin** (SQL editor in Supabase):

```sql
update profiles set role = 'admin' where email = 'you@example.com';
```

### 4. Frontend (port 3000)

```bash
cd frontend
cp .env.example .env.local
# API_BACKEND_ORIGIN / API_BACKEND_URL for the Next rewrite (defaults work for local)
npm install
npm run dev
```

Open http://localhost:3000 — **Sign up** (email + password) → verify email → **Sign in**, or **Continue with Google** → complete profile → `/dashboard`.

Public pages still work with seed data if the API/DB is down.

### Auth smoke checklist

- [ ] Signup → verification email (or API log in dev) → `/verify-email?token=…` → login works
- [ ] Unverified email cannot login
- [ ] Forgot / reset password end-to-end
- [ ] Google signup/login creates `users` + `profiles` and reaches `/dashboard`
- [ ] Logout clears session; `/dashboard` redirects to `/login`
- [ ] `/health` shows `"auth": true`

## Phase 1 roadmap

| Milestone | Status |
|---|---|
| M0 + marketing UI | Done |
| M1 Auth + DB | Done (FastAPI auth + `users` table; fill `JWT_SECRET` / Resend / Google OAuth) |
| M3/M4 Slots + booking + Razorpay | Done (add Razorpay test keys) |
| M5 Client + admin dashboards | Next |

## Stack

| App | Stack |
|---|---|
| `frontend/` | Next.js 15, TypeScript, Tailwind, cookie session via FastAPI |
| `backend/` | Python, FastAPI, SQLAlchemy async, Alembic, PyJWT, Resend, Google OAuth |
| Platform | Supabase Postgres (DB only), Razorpay (M4) |
