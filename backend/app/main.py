from __future__ import annotations

from typing import Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1 import bookings, me, payments, public, slots, webhooks
from app.core.config import settings
from app.core.errors import unhandled_error_handler

app = FastAPI(
    title="AstroSlayer API",
    version="0.1.0",
    docs_url="/docs" if settings.app_env == "development" else None,
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.add_exception_handler(Exception, unhandled_error_handler)
app.include_router(public.router, prefix="/api/v1")
app.include_router(me.router, prefix="/api/v1")
app.include_router(slots.router, prefix="/api/v1")
app.include_router(bookings.router, prefix="/api/v1")
app.include_router(payments.router, prefix="/api/v1")
app.include_router(webhooks.router, prefix="/api/v1")


@app.get("/health")
async def health() -> Dict[str, object]:
    return {
        "status": "ok",
        "database": settings.database_configured,
        "auth": bool(settings.supabase_jwt_secret),
        "razorpay": settings.razorpay_configured,
    }
