from __future__ import annotations

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.db import get_db
from app.core.security import get_current_user
from app.models.natal_profile import NatalProfile
from app.models.profile import Profile
from app.schemas.natal_profile import NatalProfileCreate, NatalProfileOut, NatalProfileUpdate

router = APIRouter(prefix="/natal-profiles", tags=["natal-profiles"])


@router.get("", response_model=list[NatalProfileOut])
async def list_natal_profiles(
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> list[NatalProfile]:
    rows = (
        await db.execute(
            select(NatalProfile)
            .where(NatalProfile.user_id == user.id)
            .order_by(NatalProfile.is_self.desc(), NatalProfile.created_at.asc())
        )
    ).scalars().all()
    return list(rows)


@router.put("/self", response_model=NatalProfileOut)
async def upsert_self_natal_profile(
    body: NatalProfileCreate,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NatalProfile:
    existing = (
        await db.execute(
            select(NatalProfile).where(
                NatalProfile.user_id == user.id,
                NatalProfile.is_self.is_(True),
            )
        )
    ).scalar_one_or_none()

    if existing:
        existing.birth_name = body.birth_name
        existing.birth_date = body.birth_date
        existing.birth_time = body.birth_time
        existing.birth_place = body.birth_place
        await db.commit()
        await db.refresh(existing)
        return existing

    row = NatalProfile(
        user_id=user.id,
        is_self=True,
        birth_name=body.birth_name,
        birth_date=body.birth_date,
        birth_time=body.birth_time,
        birth_place=body.birth_place,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


@router.post("", response_model=NatalProfileOut, status_code=status.HTTP_201_CREATED)
async def create_natal_profile(
    body: NatalProfileCreate,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NatalProfile:
    row = NatalProfile(
        user_id=user.id,
        is_self=False,
        birth_name=body.birth_name,
        birth_date=body.birth_date,
        birth_time=body.birth_time,
        birth_place=body.birth_place,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return row


@router.patch("/{profile_id}", response_model=NatalProfileOut)
async def update_natal_profile(
    profile_id: UUID,
    body: NatalProfileUpdate,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> NatalProfile:
    row = await db.get(NatalProfile, profile_id)
    if not row or row.user_id != user.id:
        raise HTTPException(status_code=404, detail="Natal profile not found")

    data = body.model_dump(exclude_unset=True)
    for key, value in data.items():
        setattr(row, key, value)
    await db.commit()
    await db.refresh(row)
    return row


@router.delete("/{profile_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
async def delete_natal_profile(
    profile_id: UUID,
    user: Annotated[Profile, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> Response:
    row = await db.get(NatalProfile, profile_id)
    if not row or row.user_id != user.id:
        raise HTTPException(status_code=404, detail="Natal profile not found")
    if row.is_self:
        raise HTTPException(status_code=400, detail="Cannot delete your own natal profile")
    await db.delete(row)
    await db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
