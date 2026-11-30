from __future__ import annotations

from typing import Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api.v1 import auth, bookings, me, natal_profiles, payments, public, slots, webhooks
from app.core.config import settings
from app.core.db import SessionLocal
from app.core.errors import unhandled_error_handler

app = FastAPI(
    title="AstroSlayer API",
    version="0.1.0",
    docs_url="/docs" if settings.app_env == "development" else None,
    redoc_url=None,
)

_cors_origins = [settings.frontend_origin]
if settings.app_env == "development":
    for origin in ("http://localhost:3000", "http://127.0.0.1:3000"):
        if origin not in _cors_origins:
            _cors_origins.append(origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.add_exception_handler(Exception, unhandled_error_handler)
app.include_router(public.router, prefix="/api/v1")
app.include_router(auth.router, prefix="/api/v1")
app.include_router(me.router, prefix="/api/v1")
app.include_router(natal_profiles.router, prefix="/api/v1")
app.include_router(slots.router, prefix="/api/v1")
app.include_router(bookings.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(webhooks.router, prefix="/api/v1")


@app.get("/health")
async def health() -> Dict[str, object]:
    db_ok = False
    db_error: str | None = None
    if SessionLocal is not None:
        try:
            async with SessionLocal() as session:
                await session.execute(text("select 1"))
            db_ok = True
        except Exception as exc:
            db_error = str(exc).split("\n", 1)[0][:200]

    return {
        "status": "ok" if (not settings.database_configured or db_ok) else "degraded",
        "database": db_ok,
        "database_error": db_error,
        "auth": settings.auth_configured,
        "mail": settings.mail_configured,
        "resend": settings.resend_configured,
        "razorpay": settings.razorpay_configured,
        "google_calendar": settings.google_calendar_configured,
    }
