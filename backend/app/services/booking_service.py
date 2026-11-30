from __future__ import annotations

from datetime import date, datetime, time, timedelta, timezone
from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.data.seed import SERVICES as SEED_SERVICES
from app.models.availability import AvailabilityException, AvailabilityRule
from app.models.booking import Booking, BookingStatus, ConsultMode
from app.models.catalog import Service, SettingsRow
from app.models.natal_profile import NatalProfile
from app.models.profile import Profile
from app.schemas.booking import BookingCreate
from app.services import google_calendar
from app.services.slots import (
    AvailabilityExceptionData,
    AvailabilityWindow,
    BusyInterval,
    SlotSettings,
    generate_slots,
)


async def resolve_service(db: AsyncSession, service_ref: str) -> Service | None:
    """Resolve by UUID, slug, or seed catalog id (svc-career → career)."""
    try:
        svc_uuid = UUID(service_ref)
    except ValueError:
        svc_uuid = None

    if svc_uuid is not None:
        service = await db.get(Service, svc_uuid)
        if service and service.is_active:
            return service

    service = (
        await db.execute(select(Service).where(Service.slug == service_ref, Service.is_active.is_(True)))
    ).scalar_one_or_none()
    if service:
        return service

    seed = next((s for s in SEED_SERVICES if s["id"] == service_ref or s["slug"] == service_ref), None)
    if seed:
        return (
            await db.execute(
                select(Service).where(Service.slug == seed["slug"], Service.is_active.is_(True))
            )
        ).scalar_one_or_none()
    return None


async def expire_stale_holds(db: AsyncSession) -> None:
    now = datetime.now(timezone.utc)
    await db.execute(
        update(Booking)
        .where(
            Booking.status == BookingStatus.pending_payment,
            Booking.hold_expires_at.is_not(None),
            Booking.hold_expires_at < now,
        )
        .values(status=BookingStatus.expired)
    )


async def load_slot_context(
    db: AsyncSession,
    service: Service,
    range_from: date | None = None,
    range_to: date | None = None,
) -> tuple[
    SlotSettings,
    list[AvailabilityWindow],
    list[AvailabilityExceptionData],
    list[BusyInterval],
]:
    del service  # reserved if per-service calendars are added later
    settings_row = await db.get(SettingsRow, 1)
    slot_settings = SlotSettings(
        timezone=(settings_row.timezone if settings_row else None) or "Asia/Kolkata",
        slot_step_min=(settings_row.slot_step_min if settings_row else None) or 30,
        buffer_min=(settings_row.buffer_min if settings_row else None) or 10,
        min_notice_hours=(settings_row.min_notice_hours if settings_row else None) or 12,
        max_advance_days=(settings_row.max_advance_days if settings_row else None) or 60,
    )

    rules = (
        await db.execute(select(AvailabilityRule).where(AvailabilityRule.is_active.is_(True)))
    ).scalars().all()
    windows = [
        AvailabilityWindow(weekday=r.weekday, start=r.start_time, end=r.end_time) for r in rules
    ]

    exceptions = (await db.execute(select(AvailabilityException))).scalars().all()
    exc_data = [
        AvailabilityExceptionData(
            on_date=e.date,
            is_blocked=e.is_blocked,
            start=e.start_time,
            end=e.end_time,
        )
        for e in exceptions
    ]

    await expire_stale_holds(db)
    await db.flush()

    now = datetime.now(timezone.utc)
    bookings = (
        await db.execute(
            select(Booking).where(
                Booking.status.in_([BookingStatus.confirmed, BookingStatus.pending_payment])
            )
        )
    ).scalars().all()

    busy: list[BusyInterval] = []
    for b in bookings:
        if b.status == BookingStatus.pending_payment:
            if not b.hold_expires_at or b.hold_expires_at < now:
                continue
        busy.append(BusyInterval(start=b.start_at, end=b.end_at))

    fb_from = range_from or now.date()
    fb_to = range_to or (fb_from + timedelta(days=slot_settings.max_advance_days))
    time_min = datetime.combine(fb_from, time.min, tzinfo=timezone.utc)
    time_max = datetime.combine(fb_to + timedelta(days=1), time.min, tzinfo=timezone.utc)
    busy.extend(await google_calendar.fetch_busy_intervals(time_min, time_max))

    return slot_settings, windows, exc_data, busy


async def get_slots_for_service(
    db: AsyncSession,
    service: Service,
    range_from: date,
    range_to: date,
) -> tuple[SlotSettings, dict[str, list[str]]]:
    slot_settings, windows, exc_data, busy = await load_slot_context(
        db, service, range_from, range_to
    )
    slots = generate_slots(
        range_start=range_from,
        range_end=range_to,
        duration_min=service.duration_min,
        settings=slot_settings,
        rules=windows,
        exceptions=exc_data,
        busy=busy,
    )
    return slot_settings, slots


def _slot_is_available(start_at: datetime, slots: dict[str, list[str]]) -> bool:
    target = start_at.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    # Also accept with +00:00
    alt = start_at.astimezone(timezone.utc).isoformat()
    for day_slots in slots.values():
        if target in day_slots or alt in day_slots:
            return True
        # Fuzzy: compare datetimes
        for s in day_slots:
            try:
                parsed = datetime.fromisoformat(s.replace("Z", "+00:00"))
                if abs((parsed - start_at.astimezone(timezone.utc)).total_seconds()) < 1:
                    return True
            except ValueError:
                continue
    return False


async def create_booking_hold(
    db: AsyncSession,
    user: Profile,
    body: BookingCreate,
) -> Booking:
    if not body.consent_given:
        raise ValueError("consent_required")

    natal = await db.get(NatalProfile, body.natal_profile_id)
    if not natal or natal.user_id != user.id:
        raise ValueError("natal_profile_not_found")

    service = await resolve_service(db, body.service_id)
    if not service:
        raise ValueError("service_not_found")

    try:
        mode = ConsultMode(body.mode)
    except ValueError as exc:
        raise ValueError("invalid_mode") from exc

    await expire_stale_holds(db)
    await db.flush()

    settings_row = await db.get(SettingsRow, 1)
    hold_minutes = (settings_row.hold_minutes if settings_row else None) or 10
    max_advance = (settings_row.max_advance_days if settings_row else None) or 60

    today = datetime.now(timezone.utc).date()
    range_from = today
    range_to = today + timedelta(days=max_advance)
    _, slots = await get_slots_for_service(db, service, range_from, range_to)

    start_at = body.start_at
    if start_at.tzinfo is None:
        start_at = start_at.replace(tzinfo=timezone.utc)
    else:
        start_at = start_at.astimezone(timezone.utc)

    if not _slot_is_available(start_at, slots):
        raise ValueError("slot_unavailable")

    end_at = start_at + timedelta(minutes=service.duration_min)
    now = datetime.now(timezone.utc)
    booking = Booking(
        user_id=user.id,
        service_id=service.id,
        start_at=start_at,
        end_at=end_at,
        status=BookingStatus.pending_payment,
        mode=mode,
        client_timezone=body.client_timezone,
        natal_profile_id=natal.id,
        birth_name=natal.birth_name,
        birth_date=natal.birth_date,
        birth_time=natal.birth_time,
        birth_place=natal.birth_place,
        question=body.question,
        consent_given=True,
        hold_expires_at=now + timedelta(minutes=hold_minutes),
    )
    db.add(booking)
    try:
        await db.commit()
    except IntegrityError as exc:
        await db.rollback()
        raise ValueError("slot_taken") from exc
    await db.refresh(booking)
    return booking


async def get_user_booking(db: AsyncSession, user_id: UUID, booking_id: UUID) -> Booking | None:
    result = await db.execute(
        select(Booking).where(Booking.id == booking_id, Booking.user_id == user_id)
    )
    return result.scalar_one_or_none()
