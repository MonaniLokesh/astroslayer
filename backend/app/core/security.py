from __future__ import annotations

import uuid
from typing import Annotated, Any, Dict, Optional

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.db import get_db
from app.models.profile import Profile, UserRole

bearer_scheme = HTTPBearer(auto_error=False)

# Cached JWKS client (fetches https://…/auth/v1/.well-known/jwks.json).
_jwks_client: Optional[PyJWKClient] = None


def _get_jwks_client() -> Optional[PyJWKClient]:
    global _jwks_client
    if not settings.supabase_url:
        return None
    if _jwks_client is None:
        jwks_url = f"{settings.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
        # lifespan + cache prevent hammering Auth on every request
        _jwks_client = PyJWKClient(jwks_url, cache_keys=True, lifespan=600)
    return _jwks_client


def _decode_access_token(token: str) -> Dict[str, Any]:
    """Verify a Supabase access token (ES256/RS256 via JWKS, or legacy HS256 secret)."""
    header = jwt.get_unverified_header(token)
    alg = header.get("alg")

    # Prefer JWKS for asymmetric keys (default on newer Supabase projects).
    if alg in ("ES256", "RS256", "EdDSA") and settings.supabase_url:
        client = _get_jwks_client()
        if client is None:
            raise jwt.InvalidTokenError("JWKS client unavailable")
        signing_key = client.get_signing_key_from_jwt(token)
        return jwt.decode(
            token,
            signing_key.key,
            algorithms=[alg],
            audience="authenticated",
        )

    # Legacy shared-secret (HS256) projects.
    if not settings.supabase_jwt_secret:
        raise jwt.InvalidTokenError("SUPABASE_JWT_SECRET not configured for HS256 tokens")
    return jwt.decode(
        token,
        settings.supabase_jwt_secret,
        algorithms=["HS256"],
        audience="authenticated",
    )


async def get_current_user(
    creds: Annotated[Optional[HTTPAuthorizationCredentials], Depends(bearer_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Profile:
    if creds is None or not creds.credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if not settings.supabase_url and not settings.supabase_jwt_secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Auth is not configured (SUPABASE_URL or SUPABASE_JWT_SECRET)",
        )

    try:
        payload = _decode_access_token(creds.credentials)
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired — sign in again",
        ) from exc
    except jwt.PyJWTError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        ) from exc

    sub = payload.get("sub")
    if not sub:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject")

    user_id = uuid.UUID(sub)
    result = await db.execute(select(Profile).where(Profile.id == user_id))
    profile = result.scalar_one_or_none()

    if profile is None:
        # Trigger may lag; create a minimal profile from JWT claims.
        email = payload.get("email")
        meta = payload.get("user_metadata") or {}
        profile = Profile(
            id=user_id,
            email=email,
            full_name=meta.get("full_name") or meta.get("name"),
            role=UserRole.client,
        )
        db.add(profile)
        await db.commit()
        await db.refresh(profile)

    return profile


async def require_admin(
    user: Annotated[Profile, Depends(get_current_user)],
) -> Profile:
    if user.role != UserRole.admin:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin only")
    return user
