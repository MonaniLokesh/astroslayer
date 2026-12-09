# Google-only auth (remove email/password)

**Date:** 2026-11-30  
**Status:** Approved design  
**Approach:** Surgical strip — remove email/password auth end-to-end; keep Google OAuth and session cookies. No DB migration.

## Goal

Authentication is Google-only. Users sign in or create an account via Google. Email/password signup, login, verification, and password reset are removed from UI and API.

## Non-goals

- Dropping `users.password_hash` or related Alembic migrations
- Removing Resend/SMTP env config or the generic mailer module
- Deleting `passwords.py` (may sit unused)
- Changing Google Calendar, booking flow, or marketing `mailto:` contact links
- Migrating or wiping existing password-based user rows

## Frontend

### `/login`

- Keep card layout and primary **Continue with Google** CTA.
- Remove: email/password form, Sign in / Sign up toggle, “or email” divider, Forgot password / Resend verification links.
- Copy: sign in or create an account with Google (no mention of email/password or verification).
- OAuth error (`?error=auth`): Google-only message (no “or use email and password”).

### Delete pages

- `frontend/app/forgot-password/page.tsx`
- `frontend/app/reset-password/page.tsx`
- `frontend/app/verify-email/page.tsx`

Old bookmarks 404. No redirect stubs required.

### Auth client (`frontend/lib/auth/client.ts`)

**Remove:** `signup`, `login`, `verifyEmail`, `forgotPassword`, `resendVerification`, `resetPassword`.

**Keep:** `authFetch`, `logout`, `refreshSession`, `googleAuthUrl`, `isSignedIn`, `AuthUser` type.

### Unchanged entry points

- Navbar Account → `/login` when signed out
- Booking wizard → `/login?next=…`
- `/auth/callback` after Google OAuth

## Backend

### Remove routes (`backend/app/api/v1/auth.py`)

- `POST /auth/signup`
- `POST /auth/login`
- `POST /auth/verify-email`
- `POST /auth/resend-verification`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Keep

- `POST /auth/logout`, `POST /auth/refresh`
- `GET /auth/google`, `GET /auth/google/callback`
- Cookie helpers (`set_auth_cookies`, `clear_auth_cookies`)
- Google user create/link by `google_sub` / email (existing behavior)

### Cleanup

- Schemas (`backend/app/schemas/auth.py`): remove `SignupRequest`, `LoginRequest`, `TokenBody`, `ForgotPasswordRequest`, `ResetPasswordRequest`. Keep `AuthUserOut`, `MessageOut`.
- Tokens (`auth_tokens.py`): remove `create_email_verify_token`, `create_password_reset_token`, and drop `email_verify` / `password_reset` from `TokenPurpose`.
- Mailer: remove `send_verify_email` and `send_password_reset_email`; leave generic `send_email` / transport helpers.
- Auth routes: stop importing password hash/verify; `_get_user_by_email` stays if Google callback still uses it (or equivalent inline query).

### Database / config

- Leave `password_hash` nullable column as-is.
- Leave Resend/SMTP settings as-is (unused by auth after this change).

## Edge cases

| Case | Behavior |
|------|----------|
| Existing password-only users | Sign in with Google using the same email; callback links `google_sub` and marks verified (existing logic) |
| Google OAuth failure | Redirect to `/login?error=auth` with Google-only error copy |
| Dead frontend routes | 404 |
| Dead API routes | FastAPI 404/405 |
| Contact mailto links | Unchanged |

## Testing

- `/login` shows only Google CTA and updated copy
- Google sign-in and new Google account still set session cookies and reach dashboard / `next`
- Booking auth gate still redirects to `/login?next=…`
- Removed pages 404; removed API paths are gone
- Logout / refresh / `/me` still work
- Marketing contact email links still work

## Out of scope follow-ups

- Migration to drop `password_hash`
- Removing mailer / Resend / SMTP entirely
- Admin tooling for password users
