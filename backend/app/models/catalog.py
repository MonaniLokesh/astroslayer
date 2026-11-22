from __future__ import annotations

from typing import Dict, List, Optional
import uuid
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Integer, Text, func
from sqlalchemy.dialects.postgresql import ARRAY, ENUM, UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import Base

# Matches existing Postgres type from 0001_initial_schema (do not recreate).
_CONSULT_MODE = ENUM(
    "phone",
    "google_meet",
    "whatsapp_video",
    name="consult_mode",
    create_type=False,
)


class Service(Base):
    __tablename__ = "services"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slug: Mapped[str] = mapped_column(Text, unique=True, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    duration_min: Mapped[int] = mapped_column(Integer, nullable=False)
    price_inr: Mapped[int] = mapped_column(Integer, nullable=False)
    price_usd: Mapped[Optional[int]] = mapped_column(Integer)
    modes: Mapped[List[str]] = mapped_column(ARRAY(_CONSULT_MODE), nullable=False, default=list)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Package(Base):
    __tablename__ = "packages"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    service_id: Mapped[Optional[uuid.UUID]] = mapped_column(UUID(as_uuid=True))
    session_count: Mapped[int] = mapped_column(Integer, nullable=False)
    validity_days: Mapped[int] = mapped_column(Integer, default=90, nullable=False)
    price_inr: Mapped[int] = mapped_column(Integer, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)


class SettingsRow(Base):
    __tablename__ = "settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, default=1)
    timezone: Mapped[str] = mapped_column(Text, default="Asia/Kolkata")
    slot_step_min: Mapped[int] = mapped_column(Integer, default=30)
    buffer_min: Mapped[int] = mapped_column(Integer, default=10)
    min_notice_hours: Mapped[int] = mapped_column(Integer, default=12)
    max_advance_days: Mapped[int] = mapped_column(Integer, default=60)
    hold_minutes: Mapped[int] = mapped_column(Integer, default=10)
    cancel_window_hours: Mapped[int] = mapped_column(Integer, default=12)
    whatsapp_number: Mapped[Optional[str]] = mapped_column(Text)
    business_name: Mapped[Optional[str]] = mapped_column(Text)
    gstin: Mapped[Optional[str]] = mapped_column(Text)
    email: Mapped[Optional[str]] = mapped_column(Text)
    tagline: Mapped[Optional[str]] = mapped_column(Text)


class Testimonial(Base):
    __tablename__ = "testimonials"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    location: Mapped[Optional[str]] = mapped_column(Text)
    text: Mapped[str] = mapped_column(Text, nullable=False)
    rating: Mapped[Optional[int]] = mapped_column(Integer)
    is_published: Mapped[bool] = mapped_column(Boolean, default=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0)
