# AstroSlayer

Personal astrologer consultation website — `frontend/` (Next.js) + `backend/` (FastAPI).

Docs: `PRD.md`, `TRD.md`, `UI_UX.md`.  
**Current:** Public UI + auth scaffolding + **calendar booking + Razorpay pay** (`/book/[slug]`).

## Run locally

### 1. Supabase (required for login)

1. Create a project at [supabase.com](https://supabase.com).
2. **Authentication → URL configuration:**  
   - Site URL: `http://localhost:3000`  
   - Redirect URLs: `http://localhost:3000/auth/callback` **and** `http://127.0.0.1:3000/auth/callback`  
   Pick one host in the browser for Google OAuth (PKCE cookies are host-specific).
3. **Email provider:** Authentication → Providers → **Email** → enabled.
4. **Custom SMTP (required to edit templates + for reliable OTP):** Supabase locks email template editing until SMTP is set. Built-in mailer is also **dev-only** (~2 emails/hour, team emails only) and always sends the default **magic-link** body.
   - Create a [Resend](https://resend.com) account, verify your domain (or use Resend’s test sender while developing), create an API key.
   - Supabase → **Authentication → Emails → SMTP Settings** → **Set up SMTP** / Enable Custom SMTP:
     - Host `smtp.resend.com`, Port `465`, User `resend`, Password = Resend API key
     - Sender email = a verified address (e.g. `noreply@yourdomain.com`)
   - Then **Authentication → Rate Limits** → raise emails/hour (starts at 30 after custom SMTP).
5. **OTP-only email template** (after SMTP is enabled): Authentication → Emails → Templates → **Magic Link**. Replace the body so it uses `{{ .Token }}` and **does not** include `{{ .ConfirmationURL }}` (that variable is what sends the URL). Subject e.g. `Your AstroSlayer sign-in code`:

   ```html
   <h2>Your sign-in code</h2>
   <p>Enter this 6-digit code in AstroSlayer. It expires shortly and can only be used once.</p>
   <p style="font-size:24px;letter-spacing:4px;"><strong>{{ .Token }}</strong></p>
   ```

6. **Google provider (required for “Continue with Google”):**  
   Without this step you get `Unsupported provider: provider is not enabled`.
   - [Google Cloud Console](https://console.cloud.google.com/) → APIs & Services → Credentials → Create **OAuth client ID** (Web application).
   - Authorized JavaScript origins: `http://localhost:3000`, `http://127.0.0.1:3000` (+ production origin).
   - Authorized redirect URIs: `https://<PROJECT_REF>.supabase.co/auth/v1/callback`  
     (copy the exact URI from Supabase → Authentication → Providers → Google).
   - Supabase → **Authentication → Providers → Google** → Enable → paste Client ID + Client Secret → Save.
   - Until SMTP + OTP template are done, use **Continue with Google** for login testing.
7. Copy Project URL and anon key (Settings → API). Newer projects sign user
   tokens with ES256 — the backend verifies them via JWKS using `SUPABASE_URL`
   alone. Only legacy HS256 projects still need `SUPABASE_JWT_SECRET`.
8. Copy the Postgres connection string (Settings → Database). Prefer direct `5432` or session pooler; if using transaction pooler `:6543`, the backend already disables asyncpg statement cache.

### 2. Backend (port 8000)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# fill DATABASE_URL, SUPABASE_URL, FRONTEND_ORIGIN
# (SUPABASE_JWT_SECRET only if your project still uses legacy HS256)
# fill RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (test mode), optional WEBHOOK_SECRET
# fill Google Calendar vars (see "Google Calendar setup" below)

alembic upgrade head
python -m app.scripts.seed_catalog
uvicorn app.main:app --reload --port 8000
```

- Health: http://localhost:8000/health (`google_calendar: true` when env is set)  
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

### 3. Frontend (port 3000)

```bash
cd frontend
cp .env.example .env.local
# fill NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, NEXT_PUBLIC_API_URL
npm install
npm run dev
```

Open http://localhost:3000 — Sign in (first visit creates your account) → complete profile → `/dashboard`.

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
