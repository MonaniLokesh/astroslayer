from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_db
from app.core.security import get_current_user
from app.models.profile import Profile
from app.schemas.booking import CreateOrderRequest, CreateOrderResponse, VerifyPaymentRequest
from app.services import payment_service

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/create-order", response_model=CreateOrderResponse)
async def create_order(
    body: CreateOrderRequest,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> CreateOrderResponse:
    if not settings.razorpay_configured:
        raise HTTPException(
            status_code=503,
            detail="Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
        )
    try:
        payment, booking, _service = await payment_service.create_order_for_booking(
            db, user, body.booking_id
        )
    except ValueError as exc:
        code = str(exc)
        mapping = {
            "booking_not_found": (404, "Booking not found"),
            "booking_not_payable": (400, "Booking cannot be paid"),
            "hold_expired": (409, "Hold expired — pick another slot"),
            "service_not_found": (404, "Service not found"),
        }
        status, detail = mapping.get(code, (400, code))
        raise HTTPException(status_code=status, detail=detail) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    return CreateOrderResponse(
        order_id=payment.razorpay_order_id,
        amount=payment.amount,
        currency=payment.currency,
        key_id=settings.razorpay_key_id,
        booking_id=booking.id,
        hold_expires_at=booking.hold_expires_at,
    )


@router.post("/verify")
async def verify_payment(
    body: VerifyPaymentRequest,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> dict:
    del user
    if not payment_service.verify_checkout_signature(
        body.razorpay_order_id, body.razorpay_payment_id, body.razorpay_signature
    ):
        raise HTTPException(status_code=400, detail="Invalid payment signature")
    try:
        payment = await payment_service.confirm_payment(
            db, body.razorpay_order_id, body.razorpay_payment_id
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {
        "status": "paid",
        "booking_id": str(payment.booking_id) if payment.booking_id else None,
        "payment_id": str(payment.id),
    }
