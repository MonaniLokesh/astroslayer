from __future__ import annotations

import logging
import secrets
import uuid
from datetime import datetime, timezone
from typing import Annotated, Optional
from urllib.parse import quote

import jwt
from fastapi import APIRouter, Cookie, Depends, HTTPException, Query, Response, status
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_db
from app.core.security import (
    ACCESS_COOKIE,
    OAUTH_NEXT_COOKIE,
    OAUTH_STATE_COOKIE,
    REFRESH_COOKIE,
)
from app.models.profile import Profile, UserRole
from app.models.user import User
from app.schemas.auth import MessageOut
from app.services.auth_tokens import (
    create_access_token,
    create_refresh_token,
    decode_token,
)
from app.services.google_oauth import (
    build_google_authorize_url,
    exchange_code_for_tokens,
    fetch_google_userinfo,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["auth"])


def _normalize_email(email: str) -> str:
    return email.strip().lower()


def _cookie_kwargs(*, max_age: int) -> dict:
    return {
        "httponly": True,
        "secure": settings.cookie_secure,
        "samesite": "lax",
        "path": "/",
        "max_age": max_age,
    }


def set_auth_cookies(response: Response, *, user_id: uuid.UUID, email: str) -> None:
    access = create_access_token(user_id=user_id, email=email)
    refresh = create_refresh_token(user_id=user_id)
    response.set_cookie(
        ACCESS_COOKIE,
        access,
        **_cookie_kwargs(max_age=settings.jwt_access_ttl_minutes * 60),
    )
    response.set_cookie(
        REFRESH_COOKIE,
        refresh,
        **_cookie_kwargs(max_age=settings.jwt_refresh_ttl_days * 24 * 60 * 60),
    )


def clear_auth_cookies(response: Response) -> None:
    for name in (ACCESS_COOKIE, REFRESH_COOKIE, OAUTH_STATE_COOKIE, OAUTH_NEXT_COOKIE):
        response.delete_cookie(name, path="/")


def _require_auth_config() -> None:
    if not settings.auth_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Auth is not configured (JWT_SECRET)",
        )


def _safe_next(next_path: Optional[str]) -> str:
    if not next_path:
        return "/dashboard"
    if not next_path.startswith("/") or next_path.startswith("//"):
        return "/dashboard"
    return next_path


async def _get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


@router.post("/logout", response_model=MessageOut)
async def logout(response: Response) -> MessageOut:
    clear_auth_cookies(response)
    return MessageOut(message="Signed out")


@router.post("/refresh", response_model=MessageOut)
async def refresh(
    response: Response,
    db: Annotated[AsyncSession, Depends(get_db)],
    refresh_token: Annotated[Optional[str], Cookie(alias=REFRESH_COOKIE)] = None,
) -> MessageOut:
    _require_auth_config()
    if not refresh_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    try:
        payload = decode_token(refresh_token, expected_type="refresh")
    except jwt.PyJWTError as exc:
        clear_auth_cookies(response)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
        ) from exc

    user_id = uuid.UUID(payload["sub"])
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if user is None:
        clear_auth_cookies(response)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    set_auth_cookies(response, user_id=user.id, email=user.email)
    return MessageOut(message="Session refreshed")


@router.get("/google")
async def google_start(
    next: Annotated[Optional[str], Query()] = None,
) -> RedirectResponse:
    _require_auth_config()
    if not settings.google_oauth_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Google sign-in is not configured",
        )

    # Keep state cookie value free of `%` / encoding — browsers/proxies mangle those.
    state = secrets.token_urlsafe(24)
    next_path = _safe_next(next)

    url = build_google_authorize_url(state=state)
    redirect = RedirectResponse(url=url, status_code=status.HTTP_302_FOUND)
    redirect.set_cookie(
        OAUTH_STATE_COOKIE,
        state,
        **_cookie_kwargs(max_age=600),
    )
    redirect.set_cookie(
        OAUTH_NEXT_COOKIE,
        next_path,
        **_cookie_kwargs(max_age=600),
    )
    return redirect


@router.get("/google/callback")
async def google_callback(
    db: Annotated[AsyncSession, Depends(get_db)],
    code: Annotated[Optional[str], Query()] = None,
    state: Annotated[Optional[str], Query()] = None,
    error: Annotated[Optional[str], Query()] = None,
    oauth_state: Annotated[Optional[str], Cookie(alias=OAUTH_STATE_COOKIE)] = None,
    oauth_next: Annotated[Optional[str], Cookie(alias=OAUTH_NEXT_COOKIE)] = None,
) -> RedirectResponse:
    _require_auth_config()
    frontend = settings.frontend_origin.rstrip("/")

    def fail(reason: str = "auth") -> RedirectResponse:
        logger.warning(
            "Google OAuth failed reason=%s has_code=%s has_state=%s cookie_state=%s",
            reason,
            bool(code),
            bool(state),
            bool(oauth_state),
        )
        resp = RedirectResponse(f"{frontend}/login?error={reason}", status_code=status.HTTP_302_FOUND)
        resp.delete_cookie(OAUTH_STATE_COOKIE, path="/")
        resp.delete_cookie(OAUTH_NEXT_COOKIE, path="/")
        return resp

    if error:
        return fail(f"google_{error}"[:64])
    if not code or not state:
        return fail("missing")

    if not oauth_state or oauth_state != state:
        return fail("state")

    next_path = _safe_next(oauth_next)

    try:
        tokens = await exchange_code_for_tokens(code)
        access = tokens.get("access_token")
        if not access:
            return fail("token")
        info = await fetch_google_userinfo(access)
    except Exception:
        logger.exception("Google OAuth exchange failed")
        return fail("exchange")

    google_sub = info.get("sub")
    email_raw = info.get("email")
    email_verified_google = bool(info.get("email_verified", False))
    full_name = info.get("name")
    if not google_sub or not email_raw or not email_verified_google:
        return fail("profile")

    email = _normalize_email(email_raw)

    result = await db.execute(select(User).where(User.google_sub == google_sub))
    user = result.scalar_one_or_none()
    if user is None:
        user = await _get_user_by_email(db, email)
        if user is not None:
            user.google_sub = google_sub
            user.email_verified = True
            user.updated_at = datetime.now(timezone.utc)
        else:
            user = User(
                id=uuid.uuid4(),
                email=email,
                password_hash=None,
                google_sub=google_sub,
                email_verified=True,
            )
            db.add(user)
            await db.flush()
            db.add(
                Profile(
                    id=user.id,
                    email=email,
                    full_name=full_name,
                    role=UserRole.client,
                )
            )

    else:
        user.email = email
        user.email_verified = True
        user.updated_at = datetime.now(timezone.utc)
        # Keep profile email in sync
        pref = await db.execute(select(Profile).where(Profile.id == user.id))
        profile = pref.scalar_one_or_none()
        if profile:
            profile.email = email
            if full_name and not profile.full_name:
                profile.full_name = full_name

    await db.commit()

    resp = RedirectResponse(f"{frontend}/auth/callback?next={quote(next_path)}", status_code=status.HTTP_302_FOUND)
    set_auth_cookies(resp, user_id=user.id, email=user.email)
    resp.delete_cookie(OAUTH_STATE_COOKIE, path="/")
    resp.delete_cookie(OAUTH_NEXT_COOKIE, path="/")
    return resp
