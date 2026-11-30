# Google-only Auth Implementation Plan

> **For agentic workers:** Execute inline. Steps use checkbox (`- [ ]`) syntax. **Do not commit** (repo rule: no git from agent).

**Goal:** Remove email/password auth from UI and API; keep Google OAuth + session cookies only.

**Architecture:** Surgical strip per `docs/superpowers/specs/2026-11-30-google-only-auth-design.md`. Delete password pages and routes; slim login to Google CTA; clean schemas/tokens/mailer helpers. No DB migration.

**Tech Stack:** Next.js (frontend), FastAPI (backend), Google OAuth, JWT cookies.

## Global Constraints

- No DB migration; leave `password_hash` column
- Leave Resend/SMTP env and generic mailer transport
- Leave `passwords.py` file unused
- Do not change booking redirects, navbar `/login`, or marketing mailto
- Do not use git / create commits

## File map

| File | Action |
|------|--------|
| `frontend/app/login/page.tsx` | Google-only UI |
| `frontend/lib/auth/client.ts` | Remove email/password helpers |
| `frontend/app/forgot-password/page.tsx` | Delete |
| `frontend/app/reset-password/page.tsx` | Delete |
| `frontend/app/verify-email/page.tsx` | Delete |
| `backend/app/api/v1/auth.py` | Remove email/password routes |
| `backend/app/schemas/auth.py` | Keep MessageOut, AuthUserOut only |
| `backend/app/services/auth_tokens.py` | Drop verify/reset token helpers |
| `backend/app/services/mailer.py` | Drop verify/reset email helpers |

---

### Task 1: Backend — strip email/password auth

**Files:**
- Modify: `backend/app/api/v1/auth.py`
- Modify: `backend/app/schemas/auth.py`
- Modify: `backend/app/services/auth_tokens.py`
- Modify: `backend/app/services/mailer.py`

- [x] **Step 1:** Reduce `schemas/auth.py` to `MessageOut` + `AuthUserOut` only
- [x] **Step 2:** In `auth_tokens.py`, set `TokenPurpose = Literal["access", "refresh"]`; remove `create_email_verify_token` and `create_password_reset_token`
- [x] **Step 3:** Remove `send_verify_email` and `send_password_reset_email` from mailer
- [x] **Step 4:** In `auth.py`, delete signup/login/verify/resend/forgot/reset routes and unused imports; keep logout, refresh, google start/callback, `_get_user_by_email`, cookie helpers

**Verify:** Backend imports cleanly — routes: `/auth/logout`, `/auth/refresh`, `/auth/google`, `/auth/google/callback`

---

### Task 2: Frontend — Google-only login + delete password pages

**Files:**
- Modify: `frontend/app/login/page.tsx`
- Modify: `frontend/lib/auth/client.ts`
- Delete: `frontend/app/forgot-password/page.tsx`
- Delete: `frontend/app/reset-password/page.tsx`
- Delete: `frontend/app/verify-email/page.tsx`

- [x] **Step 1:** Remove signup/login/verify/forgot/resend/reset from `client.ts`
- [x] **Step 2:** Rewrite login page to Google-only CTA + updated copy/error message
- [x] **Step 3:** Delete the three password/verify pages

**Verify:** Lint clean; only `googleAuthUrl` / `logout` / `isSignedIn` remain in use

---

### Task 3: Smoke check

- [x] Grep for leftover `/auth/signup`, `/forgot-password`, `verifyEmail`, etc. (only in docs)
- [x] Confirm Google paths and logout/refresh still present
