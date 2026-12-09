from __future__ import annotations

import asyncio
import json
import logging
import uuid
from datetime import datetime, timezone
from typing import Any

from app.core.config import settings
from app.services.slots import BusyInterval

logger = logging.getLogger(__name__)

SCOPES = ["https://www.googleapis.com/auth/calendar"]


def calendar_configured() -> bool:
    return bool(
        settings.google_calendar_id
        and (settings.google_service_account_file or settings.google_service_account_json)
    )


def _load_credentials():
    from google.oauth2 import service_account

    subject = settings.google_calendar_impersonate_email or None
    if settings.google_service_account_file:
        creds = service_account.Credentials.from_service_account_file(
            settings.google_service_account_file,
            scopes=SCOPES,
        )
    else:
        info = json.loads(settings.google_service_account_json)
        creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)

    if subject:
        creds = creds.with_subject(subject)
    return creds


def _build_service():
    from googleapiclient.discovery import build

    return build("calendar", "v3", credentials=_load_credentials(), cache_discovery=False)


def _rfc3339(dt: datetime) -> str:
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def _parse_rfc3339(value: str) -> datetime:
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(timezone.utc)


def _freebusy_sync(time_min: datetime, time_max: datetime) -> list[BusyInterval]:
    if not calendar_configured():
        return []

    service = _build_service()
    body = {
        "timeMin": _rfc3339(time_min),
        "timeMax": _rfc3339(time_max),
        "items": [{"id": settings.google_calendar_id}],
    }
    result = service.freebusy().query(body=body).execute()
    calendars = result.get("calendars", {})
    cal = calendars.get(settings.google_calendar_id, {})
    busy: list[BusyInterval] = []
    for block in cal.get("busy", []):
        busy.append(
            BusyInterval(
                start=_parse_rfc3339(block["start"]),
                end=_parse_rfc3339(block["end"]),
            )
        )
    errors = cal.get("errors")
    if errors:
        logger.warning("Google FreeBusy calendar errors: %s", errors)
    return busy


async def fetch_busy_intervals(time_min: datetime, time_max: datetime) -> list[BusyInterval]:
    if not calendar_configured():
        return []
    try:
        return await asyncio.to_thread(_freebusy_sync, time_min, time_max)
    except Exception:
        logger.exception("Google FreeBusy failed; continuing with DB busy only")
        return []


def _extract_meet_link(event: dict[str, Any]) -> str | None:
    hangout = event.get("hangoutLink")
    if hangout:
        return hangout
    for entry in event.get("conferenceData", {}).get("entryPoints", []) or []:
        if entry.get("entryPointType") == "video" and entry.get("uri"):
            return entry["uri"]
    return None


def _create_event_sync(
    *,
    summary: str,
    description: str,
    start_at: datetime,
    end_at: datetime,
    timezone_name: str,
    attendee_email: str | None,
    create_meet: bool,
) -> tuple[str, str | None]:
    service = _build_service()
    # Service accounts can only invite attendees when Domain-Wide Delegation is configured.
    can_invite = bool(attendee_email and settings.google_calendar_impersonate_email)
    full_description = description
    if attendee_email and not can_invite:
        full_description = f"{description}\nClient Email: {attendee_email}"

    body: dict[str, Any] = {
        "summary": summary,
        "description": full_description,
        "start": {"dateTime": _rfc3339(start_at), "timeZone": timezone_name},
        "end": {"dateTime": _rfc3339(end_at), "timeZone": timezone_name},
    }
    if can_invite:
        body["attendees"] = [{"email": attendee_email}]

    kwargs: dict[str, Any] = {
        "calendarId": settings.google_calendar_id,
        "body": body,
        "sendUpdates": "all" if can_invite else "none",
    }

    if create_meet:
        body["conferenceData"] = {
            "createRequest": {
                "requestId": str(uuid.uuid4()),
                "conferenceSolutionKey": {"type": "hangoutsMeet"},
            }
        }
        kwargs["conferenceDataVersion"] = 1

    try:
        event = service.events().insert(**kwargs).execute()
    except Exception:
        if not create_meet:
            raise
        logger.warning("Meet conference create failed; creating event without Meet")
        body.pop("conferenceData", None)
        kwargs.pop("conferenceDataVersion", None)
        event = service.events().insert(**kwargs).execute()

    event_id = event["id"]
    meet_link = _extract_meet_link(event) if create_meet else None
    return event_id, meet_link


async def create_booking_event(
    *,
    summary: str,
    description: str,
    start_at: datetime,
    end_at: datetime,
    timezone_name: str,
    attendee_email: str | None = None,
    create_meet: bool = False,
) -> tuple[str | None, str | None]:
    if not calendar_configured():
        return None, None
    try:
        return await asyncio.to_thread(
            _create_event_sync,
            summary=summary,
            description=description,
            start_at=start_at,
            end_at=end_at,
            timezone_name=timezone_name,
            attendee_email=attendee_email,
            create_meet=create_meet,
        )
    except Exception:
        logger.exception("Google Calendar create event failed")
        return None, None


def _update_event_sync(
    event_id: str,
    *,
    summary: str,
    description: str,
    start_at: datetime,
    end_at: datetime,
    timezone_name: str,
) -> None:
    service = _build_service()
    body = {
        "summary": summary,
        "description": description,
        "start": {"dateTime": _rfc3339(start_at), "timeZone": timezone_name},
        "end": {"dateTime": _rfc3339(end_at), "timeZone": timezone_name},
    }
    service.events().patch(
        calendarId=settings.google_calendar_id,
        eventId=event_id,
        body=body,
    ).execute()


async def update_booking_event(
    event_id: str,
    *,
    summary: str,
    description: str,
    start_at: datetime,
    end_at: datetime,
    timezone_name: str,
) -> bool:
    if not calendar_configured() or not event_id:
        return False
    try:
        await asyncio.to_thread(
            _update_event_sync,
            event_id,
            summary=summary,
            description=description,
            start_at=start_at,
            end_at=end_at,
            timezone_name=timezone_name,
        )
        return True
    except Exception:
        logger.exception("Google Calendar update event failed for %s", event_id)
        return False


def _delete_event_sync(event_id: str) -> None:
    service = _build_service()
    service.events().delete(
        calendarId=settings.google_calendar_id,
        eventId=event_id,
    ).execute()


async def delete_booking_event(event_id: str) -> bool:
    if not calendar_configured() or not event_id:
        return False
    try:
        await asyncio.to_thread(_delete_event_sync, event_id)
        return True
    except Exception:
        logger.exception("Google Calendar delete event failed for %s", event_id)
        return False
