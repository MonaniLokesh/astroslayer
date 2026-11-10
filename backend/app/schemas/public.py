from __future__ import annotations
from pydantic import BaseModel, ConfigDict


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class Service(StrictModel):
    id: str
    slug: str
    name: str
    description: str
    duration_min: int
    price_inr: int
    modes: list[str]
    sort_order: int


class Package(StrictModel):
    id: str
    name: str
    description: str
    service_slug: str
    session_count: int
    validity_days: int
    price_inr: int
    sort_order: int


class Testimonial(StrictModel):
    id: str
    name: str
    location: str
    text: str
    rating: int
    sort_order: int


class PublicSettings(StrictModel):
    business_name: str
    timezone: str
    whatsapp_number: str
    email: str
    tagline: str


class ServicesResponse(StrictModel):
    services: list[Service]


class PackagesResponse(StrictModel):
    packages: list[Package]


class TestimonialsResponse(StrictModel):
    testimonials: list[Testimonial]
