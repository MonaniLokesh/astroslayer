# Google Calendar availability (service account)

**Date:** 2026-11-14  
**Status:** Implemented

## Goal

Use one shared Google Calendar for live busy/free checks and write confirmed bookings back as events. Open hours stay in the app DB.

## Decisions

- **Auth:** Google service account; calendar shared with the SA email (“Make changes to events”).
- **Busy:** Merge FreeBusy into existing slot busy intervals (alongside confirmed bookings + active holds).
- **Write-back:** Create Calendar event on payment confirm; store `bookings.google_event_id`. Update/delete helpers ready for cancel/reschedule APIs.
- **Degradation:** If Calendar env missing or FreeBusy/create fails → log and continue with DB-only busy / booking without event.

## Env

- `GOOGLE_CALENDAR_ID`
- `GOOGLE_SERVICE_ACCOUNT_FILE` or `GOOGLE_SERVICE_ACCOUNT_JSON`
- Optional `GOOGLE_CALENDAR_IMPERSONATE_EMAIL` (Workspace Meet)

## Main touchpoints

- `backend/app/services/google_calendar.py` — FreeBusy + CRUD events
- `backend/app/services/booking_service.py` — merge FreeBusy in `load_slot_context`
- `backend/app/services/payment_service.py` — create event on confirm
- Migration `0002_google_event_id`
