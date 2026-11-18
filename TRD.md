# TRD: Astrologer Consultation Website

**Version:** 2.0 (Python backend, monorepo) | **Companion doc:** `PRD.md` (read it first for product requirements)

> **Instructions for Cursor / AI builder**
> - The repo has **two top-level folders: `frontend/` and `backend/`**. Create both. Do not put app code anywhere else.
> - **Backend = Python (FastAPI).** **Frontend = Next.js (TypeScript).** The frontend only does UI and login; **all business logic, pricing, slot logic, and payment verification live in the Python backend.**
> - Build in the order of Section 14 (milestones). Finish and test one milestone before starting the next.
> - Do not add libraries that are not listed here without asking.
> - Never trust values from the browser (price, duration, amounts, payment status). Never put secrets in frontend code. Only `NEXT_PUBLIC_*` variables may reach the browser.
> - When something is ambiguous, pick the simplest option, write the assumption in a code comment, and continue.

---

## 1. Tech stack

### Backend (`backend/`)
| Concern | Choice |
|---|---|
| Language | **Python 3.12** |
| Framework | **FastAPI** + **Uvicorn** |
| Validation / settings | **Pydantic v2**, **pydantic-settings** |
| Database access | **SQLAlchemy 2.0 (async)** + **asyncpg**, connected to Supabase Postgres |
| Migrations | **Alembic** |
| Auth verification | **PyJWT** (verify the Supabase access token sent by the frontend) |
| Payments | **razorpay** (official Python SDK) |
| Email | **resend** (Python SDK) |
| Background jobs | **APScheduler** (in-process: expire holds, reminders) |
| Timezones | stdlib **zoneinfo** |
| Rate limiting | **slowapi** |
| HTTP client | **httpx** |
| Tests | **pytest**, **pytest-asyncio**, **httpx.AsyncClient** |
| Lint/format | **ruff** |
| Dependencies | `requirements.txt` + a virtual environment (`python -m venv .venv`) |

### Frontend (`frontend/`)
| Concern | Choice |
|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** |
| Styling | **Tailwind CSS + shadcn/ui** |
| Auth (login UI only) | **Supabase Auth** via `@supabase/ssr` + `@supabase/supabase-js` (Google OAuth + email 6-digit OTP) |
| Forms / validation | **react-hook-form** + **Zod** |
| Dates | **date-fns** + **date-fns-tz** (display only) |
| Calendar UI | **react-day-picker** (shadcn Calendar) |
| Payments UI | Razorpay **Standard Checkout** (`checkout.js`) |
| Analytics | Vercel Analytics or Plausible |

### Platform
| Concern | Choice |
|---|---|
| Database + Auth | **Supabase** (Postgres + Auth) |
| Frontend hosting | **Vercel** |
| Backend hosting | **Render**, **Railway**, or **Fly.io** (run as a Docker container, one instance) |

## 2. Architecture

```
Browser ── Next.js (frontend/) ──────────────┐
   │  login via Supabase Auth (JS SDK)       │  REST + JSON
   │  gets access_token (JWT)                │  Authorization: Bearer <access_token>
   ▼                                         ▼
Supabase Auth                      FastAPI (backend/)
                                      ├─ verifies JWT, loads profile/role
                                      ├─ Postgres (Supabase) via SQLAlchemy
                                      ├─ Razorpay API (orders, refunds)
Razorpay ── webhook ─────────────────►├─ POST /api/v1/webhooks/razorpay
                                      ├─ Resend (emails)
                                      └─ APScheduler (expire holds, reminders)
```

Principles:
1. **The database is the source of truth** for availability and bookings. Double booking is prevented by a database constraint, not only by app code.
2. **The webhook is the source of truth for payments.** The browser callback is a fast path; the webhook guarantees correctness if the user closes the tab.
3. All times are stored in **UTC** (`timestamptz`) and converted to the user's timezone only for display.
4. The **frontend never reads or writes the database directly**. Only the backend does (so RLS is enabled with no public policies; see Section 5.1).

## 3. Repository structure

```
astrology-site/
├── README.md                    # how to run both apps
├── PRD.md
├── TRD.md
├── .gitignore
├── frontend/
│   ├── package.json
│   ├── next.config.ts
│   ├── .env.example
│   ├── middleware.ts            # refresh Supabase session, protect /dashboard and /admin routes
│   ├── app/
│   │   ├── (public)/page.tsx            # Home
│   │   ├── (public)/about/page.tsx
│   │   ├── (public)/services/page.tsx
│   │   ├── (public)/packages/page.tsx
│   │   ├── (public)/contact/page.tsx
│   │   ├── (public)/faq/page.tsx
│   │   ├── (legal)/terms | privacy | refund-policy | disclaimer
│   │   ├── book/[serviceSlug]/page.tsx  # slot pick → details → pay
│   │   ├── book/success/page.tsx
│   │   ├── login/page.tsx
│   │   ├── auth/callback/route.ts       # Supabase OAuth callback
│   │   ├── dashboard/ (bookings, packages, payments, profile)
│   │   └── admin/ (bookings, availability, services, packages, payments, testimonials, settings)
│   ├── components/ (ui/ from shadcn, booking/, admin/, marketing/)
│   └── lib/
│       ├── supabase/{client.ts,server.ts}
│       ├── api.ts               # typed fetch wrapper: adds Bearer token, handles errors
│       └── types.ts
└── backend/
    ├── requirements.txt
    ├── Dockerfile
    ├── .env.example
    ├── alembic.ini
    ├── alembic/versions/
    ├── app/
    │   ├── main.py              # FastAPI app, CORS, routers, scheduler startup
    │   ├── core/
    │   │   ├── config.py        # pydantic-settings
    │   │   ├── db.py            # async engine + session dependency
    │   │   ├── security.py      # JWT verify, get_current_user, require_admin
    │   │   └── errors.py        # consistent error responses
    │   ├── models/              # SQLAlchemy models (one file per table group)
    │   ├── schemas/             # Pydantic request/response models
    │   ├── api/v1/
    │   │   ├── public.py        # services, packages, testimonials, public settings, slots
    │   │   ├── me.py            # profile
    │   │   ├── bookings.py
    │   │   ├── payments.py
    │   │   ├── webhooks.py
    │   │   └── admin/ (bookings.py, availability.py, services.py, packages.py,
    │   │               payments.py, testimonials.py, settings.py)
    │   ├── services/            # business logic (keep route files thin)
    │   │   ├── slots.py
    │   │   ├── booking_service.py
    │   │   ├── payment_service.py
    │   │   ├── package_service.py
    │   │   └── email_service.py (+ templates/)
    │   ├── jobs/scheduler.py    # APScheduler jobs
    │   └── utils/money.py
    └── tests/
```

## 4. Environment variables

**`backend/.env`** (never committed; provide `.env.example`)
```
APP_ENV=development
FRONTEND_ORIGIN=http://localhost:3000        # for CORS
DATABASE_URL=postgresql+asyncpg://...        # Supabase Postgres connection string
SUPABASE_URL=
SUPABASE_JWT_SECRET=                         # or use the project's JWKS URL (see Section 9)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
RESEND_API_KEY=
EMAIL_FROM="AstroSlayer <astroslayer369@gmail.com>"
ADMIN_NOTIFY_EMAIL=astroslayer369@gmail.com
```

**`frontend/.env.local`**
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

Use Razorpay **test mode** keys until launch. Add `.env`, `.env.local`, `.venv/`, `node_modules/` to `.gitignore`.

Database connection note: if you use Supabase's **transaction pooler** (port 6543), asyncpg must be configured with prepared statements disabled (`connect_args={"statement_cache_size": 0}`). Using the direct or session-pooler connection string avoids this.

## 5. Database schema (Postgres on Supabase)

Create as the first Alembic migration using raw SQL (`op.execute`), then mirror it in SQLAlchemy models. The exclusion constraint and the trigger can only be created with raw SQL, so exclude them from autogenerate comparisons.

```sql
create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ============ ENUMS ============
create type booking_status as enum
  ('pending_payment','confirmed','cancelled','completed','no_show','expired');
create type payment_status as enum
  ('created','paid','failed','refunded','partially_refunded');
create type consult_mode as enum ('phone','google_meet','whatsapp_video');
create type user_role as enum ('client','admin');

-- ============ PROFILES ============
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  timezone text default 'Asia/Kolkata',
  role user_role not null default 'client',
  created_at timestamptz default now()
);

-- auto-create a profile whenever someone signs up in Supabase Auth
create function handle_new_user() returns trigger as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end; $$ language plpgsql security definer;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ============ CATALOG ============
create table services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text,
  duration_min int not null check (duration_min > 0),
  price_inr int not null check (price_inr >= 0),      -- paise (₹1 = 100)
  price_usd int,                                       -- cents, optional (Phase 2)
  modes consult_mode[] not null default '{phone}',
  is_active boolean default true,
  sort_order int default 0,
  created_at timestamptz default now()
);

create table packages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  service_id uuid references services(id),
  session_count int not null check (session_count > 0),
  validity_days int not null default 90,
  price_inr int not null,                              -- paise
  is_active boolean default true,
  sort_order int default 0
);

-- ============ AVAILABILITY (astrologer's timezone = settings.timezone) ============
create table availability_rules (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),   -- 0 = Monday ... 6 = Sunday (Python's weekday())
  start_time time not null,
  end_time time not null check (end_time > start_time),
  is_active boolean default true
);

create table availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  is_blocked boolean not null default true,    -- true = unavailable; false = extra hours
  start_time time,                              -- null + blocked = whole day off
  end_time time,
  note text
);

create table settings (                          -- single row (id = 1)
  id int primary key default 1 check (id = 1),
  timezone text default 'Asia/Kolkata',
  slot_step_min int default 30,
  buffer_min int default 10,
  min_notice_hours int default 12,
  max_advance_days int default 60,
  hold_minutes int default 10,
  cancel_window_hours int default 12,
  whatsapp_number text,
  business_name text,
  gstin text
);
insert into settings default values;

-- ============ BOOKINGS ============
create table user_packages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  package_id uuid not null references packages(id),
  sessions_total int not null,
  sessions_used int not null default 0,
  expires_at timestamptz,                       -- set when payment succeeds
  status text not null default 'pending_payment', -- pending_payment | active | expired | refunded
  created_at timestamptz default now(),
  check (sessions_used <= sessions_total)
);

create table bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  service_id uuid not null references services(id),
  user_package_id uuid references user_packages(id),   -- set if paid with a package credit
  start_at timestamptz not null,
  end_at timestamptz not null,
  status booking_status not null default 'pending_payment',
  mode consult_mode not null,
  meeting_link text,
  client_timezone text,
  -- birth details & question (personal data)
  birth_name text not null,
  birth_date date not null,
  birth_time time,                    -- nullable: "I don't know"
  birth_place text not null,
  question text,
  consent_given boolean not null default false,
  admin_notes text,                   -- private, admin only; never return in client responses
  hold_expires_at timestamptz,
  reschedule_count int default 0,
  reminder_24h_sent boolean default false,
  reminder_1h_sent boolean default false,
  created_at timestamptz default now(),
  check (end_at > start_at),
  -- THE anti-double-booking guarantee:
  constraint no_overlapping_bookings exclude using gist (
    tstzrange(start_at, end_at) with &&
  ) where (status in ('pending_payment','confirmed'))
);
create index on bookings (user_id, start_at desc);
create index on bookings (status, start_at);

-- ============ PAYMENTS ============
create table payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id),
  purpose text not null check (purpose in ('booking','package')),
  booking_id uuid references bookings(id),
  user_package_id uuid references user_packages(id),
  amount int not null,                         -- paise / cents
  currency text not null default 'INR',
  status payment_status not null default 'created',
  razorpay_order_id text unique not null,
  razorpay_payment_id text unique,
  razorpay_refund_id text,
  refunded_amount int default 0,
  raw_event jsonb,
  created_at timestamptz default now(),
  paid_at timestamptz
);

create table webhook_events (                   -- webhook idempotency
  id text primary key,                          -- Razorpay event id (x-razorpay-event-id header)
  type text,
  received_at timestamptz default now()
);

-- ============ CONTENT ============
create table testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  text text not null,
  rating smallint check (rating between 1 and 5),
  is_published boolean default false,
  sort_order int default 0
);
```

### 5.1 Row Level Security (defense in depth)

Only the Python backend talks to the database, using a server-side connection that bypasses RLS. To make sure nobody can ever reach the data through Supabase's auto-generated public API, enable RLS on **every** table and create **no policies**:

```sql
alter table profiles enable row level security;
alter table services enable row level security;
alter table packages enable row level security;
alter table availability_rules enable row level security;
alter table availability_exceptions enable row level security;
alter table settings enable row level security;
alter table bookings enable row level security;
alter table user_packages enable row level security;
alter table payments enable row level security;
alter table webhook_events enable row level security;
alter table testimonials enable row level security;
-- No policies on purpose: with RLS on and no policy, the anon/authenticated API roles can read nothing.
```

Authorization is enforced in the FastAPI layer (`get_current_user`, `require_admin`, and every query filtered by `user_id`).

**First admin:** sign up on the site, then run in the Supabase SQL editor: `update profiles set role = 'admin' where email = '<astrologer email>';`

## 6. Slot generation logic (`backend/app/services/slots.py`)

Input: `service_id`, date range, `client_tz`.

1. Load settings, the service (duration), active `availability_rules`, and `availability_exceptions` for the range.
2. For each date in range (interpreted in `settings.timezone` using `zoneinfo`):
   - Start with windows from rules matching `date.weekday()`.
   - Apply exceptions: a whole-day block removes all windows; a partial block subtracts that range; an unblocked exception adds extra windows.
3. Cut each window into candidate starts every `slot_step_min`, where `start + duration <= window end`.
4. Remove candidates that:
   - start before `now + min_notice_hours` or after `now + max_advance_days`;
   - overlap any booking with status `confirmed`, or `pending_payment` with an unexpired hold, expanded by `buffer_min` on both sides.
5. Convert to UTC and return grouped by date, as ISO strings. The frontend formats them in the client's timezone.

Write pure functions (no DB calls inside the core algorithm) so they are easy to unit test. Test with Asia/Kolkata, America/New_York, and Europe/London clients, midnight crossing, exceptions, buffers, and a fully booked day.

## 7. Booking and payment flow

```
1. Client picks service + slot ─► POST /api/v1/bookings   (auth required)
   Inside ONE transaction:
     a. expire stale holds: UPDATE bookings SET status='expired'
        WHERE status='pending_payment' AND hold_expires_at < now()
        (needed because expired holds would otherwise still block the exclusion constraint)
     b. validate with Pydantic; recompute end_at from the service's duration (ignore any client value)
     c. confirm the requested start is in the currently generated slots
     d. INSERT booking(status='pending_payment', hold_expires_at = now + hold_minutes)
        → on ExclusionViolation / IntegrityError return 409 "slot just taken"
2. Client ─► POST /api/v1/payments/create-order { booking_id }
     - verify booking belongs to the user, is pending_payment, hold not expired
     - amount = service.price_inr from the DB (NEVER from the client)
     - order = razorpay_client.order.create({amount, currency:"INR", receipt:str(booking_id),
                                            notes:{booking_id, user_id}})
     - INSERT payments(status='created', razorpay_order_id)
     - return { order_id, amount, currency, key_id }
3. Frontend opens Razorpay Standard Checkout with order_id
4a. Fast path: checkout handler returns razorpay_order_id, razorpay_payment_id, razorpay_signature
     ─► POST /api/v1/payments/verify
     - expected = HMAC_SHA256(f"{order_id}|{payment_id}", KEY_SECRET).hexdigest()
     - hmac.compare_digest(expected, signature)  (timing-safe)
     - valid → call confirm_payment(order_id, payment_id)
4b. Source of truth: Razorpay ─► POST /api/v1/webhooks/razorpay
     - body = await request.body()   (RAW bytes; do not parse before verifying)
     - verify header x-razorpay-signature = HMAC_SHA256(body, WEBHOOK_SECRET)
     - dedupe via x-razorpay-event-id in webhook_events (INSERT ... ON CONFLICT DO NOTHING; if already present, return 200)
     - payment.captured / order.paid → confirm_payment(...)
       payment.failed → mark payment failed (booking stays pending until the hold expires)
       refund.processed → mark refunded
     - return 200 fast
5. After confirmation: email the client and admin; the frontend success page polls
   GET /api/v1/bookings/{id} until status = 'confirmed'
6. Scheduler job (every minute): expire holds. (Step 1a also does this lazily.)
```

Rules:
- `confirm_payment(order_id, payment_id)` is **idempotent** and runs in a single transaction with `SELECT ... FOR UPDATE` on the payment row: if already `paid`, return without changes.
- **Late payment edge case:** payment succeeds after the hold expired and the slot was taken. Then mark the booking `cancelled`, issue an automatic Razorpay refund, email the client with a rebooking link, and log it. If the slot is still free, re-claim it (set `confirmed`) instead.
- Razorpay amounts are integers in paise.
- Use Razorpay test mode and test cards/UPI during development.
- Razorpay SDK calls are synchronous; run them with `asyncio.to_thread(...)` (or `run_in_threadpool`) so they do not block the event loop.

### Package purchase
Same flow with `purpose='package'`: create `user_packages(status='pending_payment')`, then the order. On payment, set `active` and `expires_at = now + validity_days`. Booking with a credit: in one transaction check the active package has remaining credit and is not expired, increment `sessions_used`, and create the booking as `confirmed` (the exclusion constraint still protects the slot). Cancelling within the allowed window decrements `sessions_used`.

### Cancel / reschedule
- Allowed only if `start_at - now >= cancel_window_hours`.
- Cancel: status → `cancelled`; if paid through Razorpay, create a refund via the API and update `payments`; if paid by credit, restore the credit.
- Reschedule: choose a new slot using the same slots endpoint; update `start_at`/`end_at` in one statement (the constraint re-validates); increment `reschedule_count`; resend confirmation.

## 8. API contracts (all under `/api/v1`)

| Method + path | Auth | Purpose |
|---|---|---|
| `GET /services`, `GET /packages`, `GET /testimonials`, `GET /settings/public` | public | Catalog and content |
| `GET /slots?service_id&from&to&tz` | public | Available slots (UTC ISO, grouped by date) |
| `GET /me`, `PATCH /me` | user | Profile (name, phone, timezone) |
| `POST /bookings` | user | Create held booking |
| `GET /bookings`, `GET /bookings/{id}` | owner | List/read own bookings |
| `POST /bookings/{id}/cancel` | owner | Cancel (+ refund if applicable) |
| `POST /bookings/{id}/reschedule` | owner | Move to a new slot |
| `POST /payments/create-order` | user | Razorpay order for a booking or package |
| `POST /payments/verify` | user | Verify checkout signature |
| `GET /payments` | user | Own payment history |
| `POST /packages/{id}/purchase` | user | Start a package purchase (returns order) |
| `GET /me/packages` | user | Own packages and remaining credits |
| `POST /webhooks/razorpay` | signature | Payment events |
| `GET/POST/PATCH/DELETE /admin/services`, `/admin/packages`, `/admin/availability`, `/admin/exceptions`, `/admin/testimonials`, `/admin/settings` | admin | CRUD |
| `GET /admin/bookings`, `PATCH /admin/bookings/{id}` | admin | List, set meeting link, mark complete/no-show, notes |
| `POST /admin/bookings/{id}/cancel`, `POST /admin/bookings/{id}/refund` | admin | Admin cancel / refund |
| `GET /admin/payments`, `GET /admin/stats`, `GET /admin/export/bookings.csv` | admin | Payments, revenue summary, CSV |
| `GET /health` | public | Uptime check |

Conventions: every request/response uses Pydantic schemas; errors are `{ "error": { "code": "...", "message": "..." } }`; reject unknown fields; client-facing booking responses never include `admin_notes`. FastAPI auto-generates interactive docs at `/docs` (disable or protect in production).

## 9. Auth and route protection

- The **frontend** signs users in with Supabase Auth (Google OAuth + email 6-digit OTP) and holds the session.
- Every API call to the backend includes `Authorization: Bearer <supabase access token>`.
- The **backend** dependency `get_current_user`:
  1. Reads the bearer token and verifies it with PyJWT (signature, expiry, audience `authenticated`). For projects using Supabase's asymmetric signing keys, verify against the project's JWKS endpoint; for legacy projects, use the JWT secret (`HS256`).
  2. Loads the `profiles` row by `sub` and returns it.
- `require_admin` wraps it and checks `profiles.role == 'admin'`, otherwise 403.
- Frontend `middleware.ts` refreshes the session and redirects unauthenticated users away from `/dashboard/*` and `/admin/*` (this is for UX only; the backend is the real gate).
- After first login, if `full_name` or `phone` is missing, send the user to a short "complete profile" step.
- Keep the booking intent (service, slot) in the URL or session so the user returns to checkout after login.
- **CORS:** allow only `FRONTEND_ORIGIN`, methods `GET/POST/PATCH/DELETE`, header `Authorization`. The Razorpay webhook is server-to-server and needs no CORS.

## 10. Frontend notes
- Server Components for public pages (fast and SEO-friendly); client components for the booking widget, forms, dashboards.
- Public page data comes from the backend (`GET /services`, etc.). Use Next.js caching/revalidation (e.g. revalidate every few minutes) so the site stays fast even if the backend is cold-starting.
- `lib/api.ts` is the single place that calls the backend: attaches the token, parses the error format, and exposes typed helpers.
- Booking page: Step 1 date, Step 2 time (show a timezone label with a change option), Step 3 birth details + consent checkbox, Step 4 summary + Pay. Show the hold countdown on the payment step.
- Load Razorpay's `checkout.js` only on the payment step (`next/script`, `strategy="lazyOnload"`). After success, show a "confirming..." state and poll the booking until `confirmed`.
- Handle "slot just taken" (409) by returning the user to the slot picker with a message.
- Admin UI: filterable tables, a week-view calendar, simple forms.
- SEO: `generateMetadata` per page, `sitemap.ts`, `robots.ts`, JSON-LD for the business and services.
- Legal pages: placeholder drafts that the astrologer must review and approve.
- Design: follow PRD Section 9.

## 11. Security checklist
- [ ] RLS enabled on every table with no public policies; DB credentials only in the backend.
- [ ] Every protected endpoint uses `get_current_user`/`require_admin`; every query for user data filters by the user's id.
- [ ] Prices, durations, and amounts are always read from the DB on the server.
- [ ] Razorpay signatures verified with `hmac.compare_digest`; webhook verified on the raw body.
- [ ] Webhook and confirm logic idempotent; webhook events deduped.
- [ ] Pydantic validation on all inputs; unknown fields rejected.
- [ ] Rate limit `POST /bookings` and `POST /payments/create-order` (slowapi), plus a cap on pending holds per user (e.g. 2).
- [ ] CORS restricted to the frontend origin; HTTPS only; security headers on the frontend (CSP allowing `checkout.razorpay.com`, HSTS).
- [ ] No birth details or notes in logs, URLs, or analytics events.
- [ ] `admin_notes` never included in client-facing schemas.
- [ ] `/docs` and `/openapi.json` disabled or protected in production.
- [ ] Supabase backups enabled; dependencies pinned in `requirements.txt` / `package-lock.json`.

## 12. Testing
- **Backend unit tests (pytest):** slot generation, timezone conversion, price/credit calculation, signature verification.
- **Backend integration tests:** booking hold → order → verify → confirmed; webhook arriving before browser verify; webhook replayed twice; hold expiry; payment after expiry (refund path); two simultaneous requests for one slot (exactly one succeeds); a user cannot read another user's booking (403/404). Use a separate test database or a Supabase branch, and mock the Razorpay SDK.
- **Frontend:** component tests for the booking form; **Playwright** E2E on a mobile viewport using Razorpay test mode.
- **Manual:** a real small-amount live payment and refund before announcing launch.

## 13. Local development and deployment

**Run locally**
```
# terminal 1
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000

# terminal 2
cd frontend && npm install && npm run dev        # http://localhost:3000
```
For local webhook testing, expose the backend with a tunnel (e.g. ngrok or Cloudflare Tunnel) and point a Razorpay test-mode webhook at `https://<tunnel>/api/v1/webhooks/razorpay`.

**Deploy**
1. **Supabase:** create the project, run migrations, configure Auth providers and redirect URLs for local and production, add the first admin.
2. **Backend:** deploy `backend/` to Render, Railway, or Fly.io using the `Dockerfile` (`uvicorn app.main:app --host 0.0.0.0 --port $PORT`). Run **a single instance** because APScheduler runs inside the app (if you scale to several instances, move jobs to an external cron calling a secret-protected internal endpoint, or to Supabase `pg_cron`). Use a plan that does not sleep, otherwise webhooks and the first request can be slow. Set all backend env vars. Run `alembic upgrade head` on each deploy.
3. **Frontend:** import `frontend/` into Vercel (set the root directory to `frontend`), set `NEXT_PUBLIC_*` variables, point `NEXT_PUBLIC_API_URL` to the deployed backend.
4. **Razorpay Dashboard:** add the webhook `https://<backend-domain>/api/v1/webhooks/razorpay`, select events (`payment.captured`, `payment.failed`, `order.paid`, `refund.processed`), set the webhook secret.
5. **Resend:** verify the sending domain (SPF/DKIM).
6. Connect custom domains (for example `www.domain.com` for the frontend and `api.domain.com` for the backend); update `FRONTEND_ORIGIN` and Supabase redirect URLs.
7. Switch to Razorpay live keys only after account activation; run a live test payment and refund.

## 14. Build milestones (give these to Cursor one at a time)

**M0: Monorepo setup.** Create `frontend/` (Next.js + TypeScript + Tailwind + shadcn/ui, base layout, navbar, footer, theme per PRD Section 9) and `backend/` (FastAPI skeleton, `core/config.py`, `core/db.py`, `/health`, CORS, ruff, pytest, Dockerfile). Root `README.md`, `.gitignore`, `.env.example` files.

**M1: Database and auth.** Alembic migration (Section 5), RLS statements, seed script (3 sample services, weekday availability, settings), SQLAlchemy models, `core/security.py` (JWT verify, `get_current_user`, `require_admin`), `GET/PATCH /me`. Frontend: Supabase login page (Google + email OTP), auth callback, middleware, profile completion step, `lib/api.ts`.

**M2: Public pages and catalog API.** `GET /services`, `/packages`, `/testimonials`, `/settings/public`. Frontend: Home, About, Services, Packages (display), FAQ, Contact, legal pages, SEO basics.

**M3: Availability and slots.** `services/slots.py` with unit tests, `GET /slots`, admin availability + exceptions endpoints and UI, booking UI steps 1-2.

**M4: Booking hold + Razorpay.** `POST /bookings`, create-order, checkout integration, verify, webhook, idempotent `confirm_payment`, scheduler job to expire holds, success page with polling, confirmation emails.

**M5: Dashboards.** Client dashboard (bookings, payments, profile, cancel/reschedule); admin dashboard (bookings list/detail, meeting link, status changes, payments list, services CRUD).

**M6: Packages and credits.** Package purchase flow, credit-based booking, restoration on cancel, balance in dashboard.

**M7: Polish.** Reminders (24h and 1h), admin refunds, testimonials CRUD, `.ics` download, CSV export, error states, performance/accessibility pass, error monitoring (Sentry for both apps).

**M8: Launch checklist.** Security checklist (Section 11), PRD acceptance criteria, live payment test, backup check.

## 15. Starter prompt to paste into Cursor

```
Read PRD.md and TRD.md in this repo. We are building the astrologer consultation website described there.
Create the monorepo with two top-level folders: frontend/ (Next.js + TypeScript) and backend/ (Python FastAPI).
Start with milestone M0 from TRD.md Section 14 only, using the exact stack in TRD.md Section 1.
Rules: all business logic, pricing, slot logic, and payment verification live in the Python backend;
the frontend only renders UI and handles login; no secrets in frontend code; validate all inputs with Pydantic.
When M0 is done, list what you built and how to run both apps, then wait for me to say "next" before starting M1.
```
