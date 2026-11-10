from __future__ import annotations
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_serializer


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class ProfileOut(StrictModel):
    id: UUID
    email: str | None
    full_name: str | None
    phone: str | None
    timezone: str
    role: str

    model_config = ConfigDict(from_attributes=True, extra="forbid")

    @field_serializer("role")
    def serialize_role(self, role: object) -> str:
        return getattr(role, "value", str(role))



class ProfileUpdate(StrictModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=120)
    phone: str | None = Field(default=None, min_length=8, max_length=20)
    timezone: str | None = Field(default=None, min_length=1, max_length=64)
