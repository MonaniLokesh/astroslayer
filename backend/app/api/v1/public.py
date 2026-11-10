from fastapi import APIRouter

from app.data.seed import PACKAGES, PUBLIC_SETTINGS, SERVICES, TESTIMONIALS
from app.schemas.public import (
    PackagesResponse,
    PublicSettings,
    ServicesResponse,
    TestimonialsResponse,
)

router = APIRouter()


@router.get("/services", response_model=ServicesResponse)
async def list_services() -> ServicesResponse:
    return ServicesResponse(services=SERVICES)


@router.get("/packages", response_model=PackagesResponse)
async def list_packages() -> PackagesResponse:
    return PackagesResponse(packages=PACKAGES)


@router.get("/testimonials", response_model=TestimonialsResponse)
async def list_testimonials() -> TestimonialsResponse:
    return TestimonialsResponse(testimonials=TESTIMONIALS)


@router.get("/settings/public", response_model=PublicSettings)
async def public_settings() -> PublicSettings:
    return PublicSettings.model_validate(PUBLIC_SETTINGS)
