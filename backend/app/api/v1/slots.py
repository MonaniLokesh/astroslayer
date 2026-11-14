from __future__ import annotations

from datetime import date, datetime, time, timedelta, timezone
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select

from app.core.db import SessionLocal
from app.data.seed import SERVICES
from app.models.catalog import Service
from app.schemas.booking import SlotsResponse
from app.services import google_calendar
from app.services.booking_service import get_slots_for_service
from app.services.slots import AvailabilityWindow, SlotSettings, generate_slots

router = APIRouter(tags=["slots"])

_FALLBACK_RULES = [
    AvailabilityWindow(weekday=w, start=time(10, 0), end=time(18, 0)) for w in range(0, 6)
]


@router.get("/slots", response_model=SlotsResponse)
async def list_slots(
    service_id: str = Query(...),
    from_date: date = Query(..., alias="from"),
    to_date: date = Query(..., alias="to"),
    tz: str = Query(default="Asia/Kolkata"),
) -> SlotsResponse:
    del tz  # reserved for future client-tz filtering; slots returned in UTC
    if to_date < from_date:
        raise HTTPException(status_code=400, detail="Invalid date range")
    if (to_date - from_date).days > 62:
        raise HTTPException(status_code=400, detail="Range too large")

    if SessionLocal is not None:
        try:
            async with SessionLocal() as db:
                try:
                    svc_uuid = UUID(service_id)
                    svc = await db.get(Service, svc_uuid)
                except ValueError:
                    svc = (
                        await db.execute(select(Service).where(Service.slug == service_id))
                    ).scalar_one_or_none()
                if not svc or not svc.is_active:
                    raise HTTPException(status_code=404, detail="Service not found")

                settings, slots = await get_slots_for_service(db, svc, from_date, to_date)
                return SlotsResponse(
                    service_id=str(svc.id),
                    timezone=settings.timezone,
                    slots=slots,
                )
        except HTTPException:
            raise
        except Exception:
            pass

    svc = next((s for s in SERVICES if s["id"] == service_id or s["slug"] == service_id), None)
    if not svc:
        svc = SERVICES[0]
    settings = SlotSettings(timezone="Asia/Kolkata")
    time_min = datetime.combine(from_date, time.min, tzinfo=timezone.utc)
    time_max = datetime.combine(to_date + timedelta(days=1), time.min, tzinfo=timezone.utc)
    busy = await google_calendar.fetch_busy_intervals(time_min, time_max)
    slots = generate_slots(
        range_start=from_date,
        range_end=to_date,
        duration_min=svc["duration_min"],
        settings=settings,
        rules=_FALLBACK_RULES,
        exceptions=[],
        busy=busy,
    )
    return SlotsResponse(service_id=svc["id"], timezone=settings.timezone, slots=slots)
