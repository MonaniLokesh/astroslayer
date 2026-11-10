from __future__ import annotations

import asyncio
import hashlib
import hmac
from datetime import datetime, timezone
from uuid import UUID

import httpx
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.booking import Booking, BookingStatus
from app.models.catalog import Service
from app.models.payment import Payment, PaymentStatus, WebhookEvent
from app.models.profile import Profile

RAZORPAY_API = "https://api.razorpay.com/v1"


async def _razorpay_post(path: str, payload: dict) -> dict:
    if not settings.razorpay_key_id or not settings.razorpay_key_secret:
        raise RuntimeError("razorpay_not_configured")

    def _call() -> dict:
        with httpx.Client(
            auth=(settings.razorpay_key_id, settings.razorpay_key_secret),
            timeout=30.0,
        ) as client:
            res = client.post(f"{RAZORPAY_API}{path}", json=payload)
            res.raise_for_status()
            return res.json()

    return await asyncio.to_thread(_call)


async def create_order_for_booking(
    db: AsyncSession,
    user: Profile,
    booking_id: UUID,
) -> tuple[Payment, Booking, Service]:
    result = await db.execute(
        select(Booking).where(Booking.id == booking_id, Booking.user_id == user.id)
    )
    booking = result.scalar_one_or_none()
    if not booking:
        raise ValueError("booking_not_found")
    if booking.status != BookingStatus.pending_payment:
        raise ValueError("booking_not_payable")
    now = datetime.now(timezone.utc)
    if booking.hold_expires_at and booking.hold_expires_at < now:
        booking.status = BookingStatus.expired
        await db.commit()
        raise ValueError("hold_expired")

    service = await db.get(Service, booking.service_id)
    if not service:
        raise ValueError("service_not_found")

    amount = service.price_inr
    order = await _razorpay_post(
        "/orders",
        {
            "amount": amount,
            "currency": "INR",
            "receipt": str(booking.id)[:40],
            "notes": {"booking_id": str(booking.id), "user_id": str(user.id)},
        },
    )
    payment = Payment(
        user_id=user.id,
        purpose="booking",
        booking_id=booking.id,
        amount=amount,
        currency="INR",
        status=PaymentStatus.created,
        razorpay_order_id=order["id"],
    )
    db.add(payment)
    await db.commit()
    await db.refresh(payment)
    await db.refresh(booking)
    return payment, booking, service


async def confirm_payment(
    db: AsyncSession,
    order_id: str,
    payment_id: str,
) -> Payment:
    result = await db.execute(
        select(Payment).where(Payment.razorpay_order_id == order_id).with_for_update()
    )
    payment = result.scalar_one_or_none()
    if not payment:
        raise ValueError("payment_not_found")
    if payment.status == PaymentStatus.paid:
        return payment

    payment.status = PaymentStatus.paid
    payment.razorpay_payment_id = payment_id
    payment.paid_at = datetime.now(timezone.utc)

    if payment.booking_id:
        booking = await db.get(Booking, payment.booking_id)
        if booking and booking.status in (
            BookingStatus.pending_payment,
            BookingStatus.expired,
        ):
            booking.status = BookingStatus.confirmed
            booking.hold_expires_at = None

    await db.commit()
    await db.refresh(payment)
    return payment


def verify_checkout_signature(order_id: str, payment_id: str, signature: str) -> bool:
    if not settings.razorpay_key_secret:
        return False
    expected = hmac.new(
        settings.razorpay_key_secret.encode(),
        f"{order_id}|{payment_id}".encode(),
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(body: bytes, signature: str) -> bool:
    if not settings.razorpay_webhook_secret:
        return False
    expected = hmac.new(
        settings.razorpay_webhook_secret.encode(),
        body,
        hashlib.sha256,
    ).hexdigest()
    return hmac.compare_digest(expected, signature)


async def record_webhook_event(db: AsyncSession, event_id: str, event_type: str) -> bool:
    existing = await db.get(WebhookEvent, event_id)
    if existing:
        return False
    db.add(WebhookEvent(id=event_id, type=event_type))
    try:
        await db.commit()
        return True
    except Exception:
        await db.rollback()
        return False
