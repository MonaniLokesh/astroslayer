from __future__ import annotations

from datetime import date, datetime, time
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class NatalProfileCreate(StrictModel):
    birth_name: str = Field(min_length=1, max_length=120)
    birth_date: date
    birth_time: time
    birth_place: str = Field(min_length=1, max_length=200)


class NatalProfileUpdate(StrictModel):
    birth_name: str | None = Field(default=None, min_length=1, max_length=120)
    birth_date: date | None = None
    birth_time: time | None = None
    birth_place: str | None = Field(default=None, min_length=1, max_length=200)


class NatalProfileOut(StrictModel):
    id: UUID
    user_id: UUID
    is_self: bool
    birth_name: str
    birth_date: date
    birth_time: time
    birth_place: str
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True, extra="forbid")
