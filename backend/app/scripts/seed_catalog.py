from __future__ import annotations
"""Seed catalog + weekday availability. Run: python -m app.scripts.seed_catalog"""

import asyncio
import uuid
from datetime import time

from sqlalchemy import select

from app.core.db import SessionLocal
from app.data.seed import PACKAGES, PUBLIC_SETTINGS, SERVICES, TESTIMONIALS
from app.models.availability import AvailabilityRule
from app.models.catalog import Package, Service, SettingsRow, Testimonial


async def seed() -> None:
    if SessionLocal is None:
        raise SystemExit("DATABASE_URL is not set")

    async with SessionLocal() as db:
        # Settings
        row = await db.get(SettingsRow, 1)
        if row is None:
            row = SettingsRow(id=1)
            db.add(row)
        row.business_name = PUBLIC_SETTINGS["business_name"]
        row.timezone = PUBLIC_SETTINGS["timezone"]
        row.whatsapp_number = PUBLIC_SETTINGS["whatsapp_number"]
        row.email = PUBLIC_SETTINGS["email"]
        row.tagline = PUBLIC_SETTINGS["tagline"]

        service_ids: dict[str, uuid.UUID] = {}
        for item in SERVICES:
            existing = (
                await db.execute(select(Service).where(Service.slug == item["slug"]))
            ).scalar_one_or_none()
            if existing:
                svc = existing
            else:
                svc = Service(id=uuid.uuid5(uuid.NAMESPACE_URL, item["id"]))
                db.add(svc)
            svc.slug = item["slug"]
            svc.name = item["name"]
            svc.description = item["description"]
            svc.duration_min = item["duration_min"]
            svc.price_inr = item["price_inr"]
            svc.modes = item["modes"]
            svc.is_active = True
            svc.sort_order = item["sort_order"]
            service_ids[item["slug"]] = svc.id

        await db.flush()

        for item in PACKAGES:
            existing = (
                await db.execute(select(Package).where(Package.name == item["name"]))
            ).scalar_one_or_none()
            pkg = existing or Package(id=uuid.uuid5(uuid.NAMESPACE_URL, item["id"]))
            if existing is None:
                db.add(pkg)
            pkg.name = item["name"]
            pkg.description = item["description"]
            pkg.service_id = service_ids.get(item["service_slug"])
            pkg.session_count = item["session_count"]
            pkg.validity_days = item["validity_days"]
            pkg.price_inr = item["price_inr"]
            pkg.is_active = True
            pkg.sort_order = item["sort_order"]

        for item in TESTIMONIALS:
            existing = (
                await db.execute(select(Testimonial).where(Testimonial.name == item["name"]))
            ).scalar_one_or_none()
            t = existing or Testimonial(id=uuid.uuid5(uuid.NAMESPACE_URL, item["id"]))
            if existing is None:
                db.add(t)
            t.name = item["name"]
            t.location = item["location"]
            t.text = item["text"]
            t.rating = item["rating"]
            t.is_published = True
            t.sort_order = item["sort_order"]

        # Mon–Sat 10:00–18:00 Asia/Kolkata (weekday 0=Mon ... 5=Sat)
        rules = (await db.execute(select(AvailabilityRule))).scalars().all()
        if not rules:
            for weekday in range(0, 6):
                db.add(
                    AvailabilityRule(
                        weekday=weekday,
                        start_time=time(10, 0),
                        end_time=time(18, 0),
                        is_active=True,
                    )
                )

        await db.commit()
        print("Seed complete.")


if __name__ == "__main__":
    asyncio.run(seed())
