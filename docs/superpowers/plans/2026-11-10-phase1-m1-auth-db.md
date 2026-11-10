# Phase 1 M1 — Auth & Database Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Supabase Auth + full TRD schema + `/me` APIs and login UI without changing the Observatory dusk public marketing look.

**Architecture:** Frontend signs in via Supabase; FastAPI verifies JWT and loads `profiles`. Alembic applies TRD §5 schema (including tables for later milestones). Catalog seed lands in DB; public routes prefer DB then fall back to in-memory seed.

**Tech Stack:** SQLAlchemy 2 async, asyncpg, Alembic, PyJWT; `@supabase/ssr`, `@supabase/supabase-js`; existing FastAPI + Next.js 15.

## Global Constraints

- Preserve `UI_UX.md` visual language on new pages.
- No Razorpay / slots / booking logic in M1.
- Secrets only in `.env` / `.env.local`; update `.env.example` files.
- Prices remain server-side (DB seed).
- RLS on all tables, no public policies.

---

### Task 1: Backend DB layer + migration + models

**Files:** `backend/requirements.txt`, `backend/app/core/config.py`, `db.py`, `models/*`, `alembic.ini`, `alembic/versions/0001_initial.py`, seed script

- [ ] Add deps: sqlalchemy[asyncio], asyncpg, alembic, PyJWT, greenlet
- [ ] Extend Settings with DATABASE_URL, SUPABASE_URL, SUPABASE_JWT_SECRET
- [ ] Async engine/session; Alembic env
- [ ] Raw SQL migration for TRD §5 (+ RLS); handle `auth.users` FK only when schema exists (Supabase)
- [ ] SQLAlchemy models for profiles, services, packages, settings, testimonials, availability (bookings/payments models stubbed for later)
- [ ] Seed script upserting catalog

### Task 2: Backend auth + `/me` + wire public from DB

**Files:** `security.py`, `api/v1/me.py`, update `public.py`, `main.py`

- [ ] JWT verify HS256 with SUPABASE_JWT_SECRET, audience `authenticated`
- [ ] `get_current_user` / `require_admin`
- [ ] `GET/PATCH /me`
- [ ] Public catalog reads DB when connected else seed

### Task 3: Frontend Supabase auth + gated stubs

**Files:** supabase clients, middleware, login, callback, complete-profile, dashboard, admin, api.ts, navbar Sign in link

- [ ] Install `@supabase/ssr` `@supabase/supabase-js`
- [ ] Login (Google + magic link), callback, complete-profile
- [ ] Middleware protects `/dashboard` and `/admin`
- [ ] Placeholder dashboard/admin pages in dusk UI
- [ ] Authenticated `apiFetch` for `/me`

### Task 4: Docs + verify

- [ ] Update README with Supabase setup (Auth providers, redirect URLs, migration, first admin SQL)
- [ ] Commit
