from __future__ import annotations

from typing import Dict, List, Optional
from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings


class Base(DeclarativeBase):
    pass


engine = None
SessionLocal: Optional[async_sessionmaker[AsyncSession]] = None

if settings.database_configured:
    # Transaction pooler (port 6543) needs statement_cache_size=0 for asyncpg.
    connect_args: dict = {}
    if ":6543" in settings.database_url:
        connect_args["statement_cache_size"] = 0

    engine = create_async_engine(
        settings.database_url,
        pool_pre_ping=True,
        connect_args=connect_args,
    )
    SessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    if SessionLocal is None:
        raise RuntimeError("DATABASE_URL is not configured")
    async with SessionLocal() as session:
        yield session
