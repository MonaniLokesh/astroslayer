from __future__ import annotations

from pydantic import BaseModel


class MessageOut(BaseModel):
    message: str


class AuthUserOut(BaseModel):
    id: str
    email: str
    email_verified: bool
