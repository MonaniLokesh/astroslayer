# Natal profiles for booking (skip re-entering birth details)

**Date:** 2026-11-30  
**Status:** Approved design  
**Approach:** First-class `natal_profiles` table — self collected at onboarding; booking shows editable card + saved people list + add popup; edits always persist.

## Goal

Users enter birth details once (after login / complete-profile). During booking they see those details in an editable card instead of a blank form every time. They can book for someone else, save that person, and reuse them later.

## Non-goals

- Dashboard-only people manager UI (beyond complete-profile + booking)
- Auto-backfill natal profiles from historical booking birth fields
- Relationship labels (spouse, child, etc.) beyond `birth_name`
- Changing payment, slots, or service selection flow

## Data model

### New table: `natal_profiles`

| Column | Type | Notes |
|--------|------|--------|
| `id` | UUID PK | |
| `user_id` | UUID FK | Owner (same id as `profiles.id` / `users.id`) |
| `is_self` | boolean | Exactly one `true` per user (partial unique index) |
| `birth_name` | text | Required |
| `birth_date` | date | Required |
| `birth_time` | time | Required (NOT NULL); API and UI both require it |
| `birth_place` | text | Required |
| `created_at` / `updated_at` | timestamptz | |

### Bookings

- Keep existing snapshot columns: `birth_name`, `birth_date`, `birth_time`, `birth_place`
- Add nullable `natal_profile_id` FK → `natal_profiles.id`
- On create: require `natal_profile_id` owned by current user; copy birth fields from that row onto the booking

Past bookings without `natal_profile_id` remain valid.

## Onboarding

### `/complete-profile`

Extend to collect:

- Existing: `full_name`, `phone`, `timezone`
- New: self `birth_name`, `birth_date`, `birth_time`, `birth_place`

On save: PATCH contact via `/me`, create or update the `is_self` natal profile.

### Completeness gate

Profile is incomplete if missing name, phone, **or** self natal profile. Redirect to `/complete-profile` (with `?next=` when returning to booking) from:

- Dashboard (existing gate, extended)
- Booking wizard before Details (new)

Existing users with name/phone but no self natal row: show complete-profile focused on birth fields (contact pre-filled / already set).

## Booking Details UX

Wizard order unchanged: Date → Time → Details → Pay.

On Details (authenticated + complete):

1. **Selected person card** (default: self) — editable birth name/date/time/place. Hint: edits save to that person’s profile automatically.
2. **“Book for someone else?”** — compact list of non-self natal profiles. Tap → select and load into the card.
3. **“+ Add someone new”** — modal with birth fields → Save & select (POST natal profile, select it).
4. Unchanged: mode, optional question, consent → Continue to Pay.

Edit behavior: before “Continue to Pay” (and on Save in the add modal), PATCH/POST the selected natal profile so the DB is current. Booking create sends only `natal_profile_id` (plus mode/question/consent/slot fields); the server copies the birth snapshot.

## API

### `GET /natal-profiles`

List current user’s natal profiles (self first).

### `POST /natal-profiles`

Create a non-self person (`is_self` forced false). Body: birth fields.

### `PATCH /natal-profiles/{id}`

Update birth fields for a profile owned by the user (self or other). Always persists.

### `DELETE /natal-profiles/{id}`

Delete a non-self profile only. Reject deleting `is_self`.

### Self upsert

`PUT /natal-profiles/self` — create or update the caller’s `is_self` row (used by complete-profile and by the booking card when self is selected). `POST /natal-profiles` only creates non-self people.

### `POST /bookings`

- Require `natal_profile_id` (owned by current user)
- Copy birth snapshot from that natal profile onto the booking
- Do not accept client-supplied birth fields as input for create

### `GET/PATCH /me`

Unchanged for contact fields. Frontend determines natal completeness via `GET /natal-profiles` (presence of `is_self`).

## Frontend touchpoints

| Area | Change |
|------|--------|
| [`frontend/app/complete-profile/page.tsx`](frontend/app/complete-profile/page.tsx) | Add birth fields; create self natal profile |
| [`frontend/components/booking/booking-wizard.tsx`](frontend/components/booking/booking-wizard.tsx) | Replace blank details form with card + people list + add modal |
| Dashboard gate | Also require self natal profile |
| Auth/booking redirects | Preserve `next` through complete-profile |
| API client | Natal profile CRUD helpers |

Reuse existing birth date/time pickers.

## Edge cases

| Case | Behavior |
|------|----------|
| Delete self | Forbidden |
| Edit card then pay | Persist natal profile before continue; booking create copies from DB |
| Old bookings | Snapshot only; no `natal_profile_id` |
| Returning users | No backfill from history; fill self once; add others as needed |
| Book while incomplete | After Google login → complete-profile → back to book |

## Testing

- Complete-profile blocks until self birth details exist
- Details shows self pre-filled; PATCH persists edits
- Add someone else → list + select → booking has snapshot + `natal_profile_id`
- Cannot delete self; can delete other
- Incomplete users redirected from dashboard and booking Details

## Out of scope follow-ups

- Dashboard people manager
- Migrating historical booking birth data into natal profiles
- Relationship metadata beyond birth name
