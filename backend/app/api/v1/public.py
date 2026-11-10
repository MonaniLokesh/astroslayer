from fastapi import APIRouter
from sqlalchemy import select

from app.core.db import SessionLocal
from app.data.seed import PACKAGES, PUBLIC_SETTINGS, SERVICES, TESTIMONIALS
from app.models.catalog import Package, Service, SettingsRow, Testimonial
from app.schemas.public import (
    PackagesResponse,
    PublicSettings,
    ServicesResponse,
    TestimonialsResponse,
)

router = APIRouter()


@router.get("/services", response_model=ServicesResponse)
async def list_services() -> ServicesResponse:
    if SessionLocal is not None:
        try:
            async with SessionLocal() as db:
                rows = (
                    await db.execute(
                        select(Service)
                        .where(Service.is_active.is_(True))
                        .order_by(Service.sort_order)
                    )
                ).scalars().all()
                if rows:
                    return ServicesResponse(
                        services=[
                            {
                                "id": str(r.id),
                                "slug": r.slug,
                                "name": r.name,
                                "description": r.description or "",
                                "duration_min": r.duration_min,
                                "price_inr": r.price_inr,
                                "modes": list(r.modes or []),
                                "sort_order": r.sort_order,
                            }
                            for r in rows
                        ]
                    )
        except Exception:
            pass
    return ServicesResponse(services=SERVICES)


@router.get("/packages", response_model=PackagesResponse)
async def list_packages() -> PackagesResponse:
    if SessionLocal is not None:
        try:
            async with SessionLocal() as db:
                rows = (
                    await db.execute(
                        select(Package, Service.slug)
                        .outerjoin(Service, Package.service_id == Service.id)
                        .where(Package.is_active.is_(True))
                        .order_by(Package.sort_order)
                    )
                ).all()
                if rows:
                    return PackagesResponse(
                        packages=[
                            {
                                "id": str(pkg.id),
                                "name": pkg.name,
                                "description": pkg.description or "",
                                "service_slug": slug or "",
                                "session_count": pkg.session_count,
                                "validity_days": pkg.validity_days,
                                "price_inr": pkg.price_inr,
                                "sort_order": pkg.sort_order,
                            }
                            for pkg, slug in rows
                        ]
                    )
        except Exception:
            pass
    return PackagesResponse(packages=PACKAGES)


@router.get("/testimonials", response_model=TestimonialsResponse)
async def list_testimonials() -> TestimonialsResponse:
    if SessionLocal is not None:
        try:
            async with SessionLocal() as db:
                rows = (
                    await db.execute(
                        select(Testimonial)
                        .where(Testimonial.is_published.is_(True))
                        .order_by(Testimonial.sort_order)
                    )
                ).scalars().all()
                if rows:
                    return TestimonialsResponse(
                        testimonials=[
                            {
                                "id": str(r.id),
                                "name": r.name,
                                "location": r.location or "",
                                "text": r.text,
                                "rating": r.rating or 5,
                                "sort_order": r.sort_order,
                            }
                            for r in rows
                        ]
                    )
        except Exception:
            pass
    return TestimonialsResponse(testimonials=TESTIMONIALS)


@router.get("/settings/public", response_model=PublicSettings)
async def public_settings() -> PublicSettings:
    if SessionLocal is not None:
        try:
            async with SessionLocal() as db:
                row = await db.get(SettingsRow, 1)
                if row and row.business_name:
                    return PublicSettings(
                        business_name=row.business_name,
                        timezone=row.timezone or "Asia/Kolkata",
                        whatsapp_number=row.whatsapp_number or "",
                        email=row.email or "",
                        tagline=row.tagline or "",
                    )
        except Exception:
            pass
    return PublicSettings.model_validate(PUBLIC_SETTINGS)
