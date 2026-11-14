from __future__ import annotations

from datetime import date, datetime, time
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class SlotsResponse(StrictModel):
    service_id: str
    timezone: str
    slots: dict[str, list[str]]


class BookingCreate(StrictModel):
    # UUID, DB slug (e.g. "career"), or seed id (e.g. "svc-career")
    service_id: str = Field(min_length=1, max_length=64)
    start_at: datetime
    mode: str = Field(default="google_meet")
    client_timezone: str = Field(default="Asia/Kolkata", min_length=1, max_length=64)
    birth_name: str = Field(min_length=1, max_length=120)
    birth_date: date
    birth_time: time | None = None
    birth_place: str = Field(min_length=1, max_length=200)
    question: str | None = Field(default=None, max_length=2000)
    consent_given: bool


class BookingOut(StrictModel):
    id: UUID
    service_id: UUID
    start_at: datetime
    end_at: datetime
    status: str
    mode: str
    client_timezone: str | None
    birth_name: str
    birth_date: date
    birth_time: time | None
    birth_place: str
    question: str | None
    hold_expires_at: datetime | None
    meeting_link: str | None = None
    price_inr: int | None = None
    service_name: str | None = None

    model_config = ConfigDict(from_attributes=True, extra="forbid")


class CreateOrderRequest(StrictModel):
    booking_id: UUID


class CreateOrderResponse(StrictModel):
    order_id: str
    amount: int
    currency: str
    key_id: str
    booking_id: UUID
    hold_expires_at: datetime | None


class VerifyPaymentRequest(StrictModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
