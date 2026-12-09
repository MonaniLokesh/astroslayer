from __future__ import annotations

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.security import get_current_user
from app.models.booking import Booking
from app.models.catalog import Service
from app.models.profile import Profile
from app.schemas.booking import BookingCreate, BookingOut
from app.services.booking_service import create_booking_hold, get_user_booking

router = APIRouter(prefix="/bookings", tags=["bookings"])


def _to_out(booking, service: Service | None = None) -> BookingOut:
    return BookingOut(
        id=booking.id,
        service_id=booking.service_id,
        start_at=booking.start_at,
        end_at=booking.end_at,
        status=booking.status.value if hasattr(booking.status, "value") else str(booking.status),
        mode=booking.mode.value if hasattr(booking.mode, "value") else str(booking.mode),
        client_timezone=booking.client_timezone,
        natal_profile_id=booking.natal_profile_id,
        birth_name=booking.birth_name,
        birth_date=booking.birth_date,
        birth_time=booking.birth_time,
        birth_place=booking.birth_place,
        question=booking.question,
        hold_expires_at=booking.hold_expires_at,
        meeting_link=booking.meeting_link,
        price_inr=service.price_inr if service else None,
        service_name=service.name if service else None,
    )


@router.post("", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
async def create_booking(
    body: BookingCreate,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BookingOut:
    try:
        booking = await create_booking_hold(db, user, body)
    except ValueError as exc:
        code = str(exc)
        if code == "consent_required":
            raise HTTPException(status_code=400, detail="Consent is required") from exc
        if code == "natal_profile_not_found":
            raise HTTPException(status_code=404, detail="Natal profile not found") from exc
        if code == "service_not_found":
            raise HTTPException(status_code=404, detail="Service not found") from exc
        if code == "invalid_mode":
            raise HTTPException(status_code=400, detail="Invalid consultation mode") from exc
        if code == "slot_unavailable":
            raise HTTPException(status_code=409, detail="Slot is no longer available") from exc
        if code == "slot_taken":
            raise HTTPException(status_code=409, detail="Slot just taken") from exc
        raise HTTPException(status_code=400, detail=code) from exc

    service = await db.get(Service, booking.service_id)
    return _to_out(booking, service)


@router.get("", response_model=list[BookingOut])
async def list_my_bookings(
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[BookingOut]:
    rows = (
        await db.execute(
            select(Booking, Service)
            .outerjoin(Service, Booking.service_id == Service.id)
            .where(Booking.user_id == user.id)
            .order_by(Booking.start_at.desc())
        )
    ).all()
    return [_to_out(booking, service) for booking, service in rows]


@router.get("/{booking_id}", response_model=BookingOut)
async def read_booking(
    booking_id: UUID,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> BookingOut:
    booking = await get_user_booking(db, user.id, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    service = await db.get(Service, booking.service_id)
    return _to_out(booking, service)
