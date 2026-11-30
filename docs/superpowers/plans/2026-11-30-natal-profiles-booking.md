# Natal Profiles Booking Implementation Plan

> **For agentic workers:** Implement task-by-task. No git commits (repo rule).

**Goal:** Collect birth details once on complete-profile; booking shows editable natal card + saved people + add modal; bookings snapshot from `natal_profile_id`.

**Architecture:** New `natal_profiles` table + CRUD API (`GET/POST/PATCH/DELETE`, `PUT /self`). Booking create requires `natal_profile_id` and copies birth fields. Frontend extends complete-profile and replaces booking Details form.

**Tech Stack:** FastAPI, SQLAlchemy, Alembic, Next.js, existing birth pickers.

**Spec:** `docs/superpowers/specs/2026-11-30-natal-profiles-booking-design.md`

## File map

| File | Responsibility |
|------|----------------|
| `backend/app/models/natal_profile.py` | Model |
| `backend/alembic/versions/*_natal_profiles.py` | Migration |
| `backend/app/schemas/natal_profile.py` | Pydantic schemas |
| `backend/app/api/v1/natal_profiles.py` | Routes |
| `backend/app/schemas/booking.py` + service | Require `natal_profile_id`, copy snapshot |
| `frontend/lib/api` | Client helpers |
| `frontend/app/complete-profile/page.tsx` | Birth fields + PUT self |
| `frontend/app/dashboard/page.tsx` | Gate on self natal |
| `frontend/components/booking/booking-wizard.tsx` | Card + list + modal |

## Tasks

- [x] Task 1: Backend model + migration + schemas + API
- [x] Task 2: Booking create uses `natal_profile_id`
- [x] Task 3: Frontend API client + complete-profile + dashboard gate
- [x] Task 4: Booking wizard Details UX
- [x] Task 5: Smoke-check types/lints

---
