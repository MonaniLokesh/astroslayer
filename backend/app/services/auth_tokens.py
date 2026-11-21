from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Literal, Optional

import jwt

from app.core.config import settings

TokenPurpose = Literal["access", "refresh", "email_verify", "password_reset"]


def _require_secret() -> str:
    if not settings.jwt_secret:
        raise RuntimeError("JWT_SECRET is not configured")
    return settings.jwt_secret


def _encode(payload: Dict[str, Any], expires_delta: timedelta) -> str:
    now = datetime.now(timezone.utc)
    body = {
        **payload,
        "iat": now,
        "exp": now + expires_delta,
        "jti": str(uuid.uuid4()),
    }
    return jwt.encode(body, _require_secret(), algorithm="HS256")


def create_access_token(*, user_id: uuid.UUID, email: str) -> str:
    return _encode(
        {"sub": str(user_id), "email": email, "type": "access"},
        timedelta(minutes=settings.jwt_access_ttl_minutes),
    )


def create_refresh_token(*, user_id: uuid.UUID) -> str:
    return _encode(
        {"sub": str(user_id), "type": "refresh"},
        timedelta(days=settings.jwt_refresh_ttl_days),
    )


def create_email_verify_token(*, user_id: uuid.UUID, email: str) -> str:
    return _encode(
        {"sub": str(user_id), "email": email, "type": "email_verify"},
        timedelta(hours=settings.jwt_email_ttl_hours),
    )


def create_password_reset_token(*, user_id: uuid.UUID, email: str) -> str:
    return _encode(
        {"sub": str(user_id), "email": email, "type": "password_reset"},
        timedelta(hours=settings.jwt_reset_ttl_hours),
    )


def decode_token(token: str, *, expected_type: Optional[TokenPurpose] = None) -> Dict[str, Any]:
    payload = jwt.decode(token, _require_secret(), algorithms=["HS256"])
    if expected_type is not None and payload.get("type") != expected_type:
        raise jwt.InvalidTokenError(f"Expected token type {expected_type}")
    return payload
