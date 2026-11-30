"""Natal profiles for reusable birth details; booking natal_profile_id.

Revision ID: 0004
Revises: 0003
Create Date: 2026-11-30
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0004"
down_revision: Union[str, None] = "0003"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        create table if not exists natal_profiles (
          id uuid primary key default gen_random_uuid(),
          user_id uuid not null references profiles(id) on delete cascade,
          is_self boolean not null default false,
          birth_name text not null,
          birth_date date not null,
          birth_time time not null,
          birth_place text not null,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now()
        )
        """
    )
    op.execute("create index if not exists natal_profiles_user_id_idx on natal_profiles (user_id)")
    op.execute(
        """
        create unique index if not exists natal_profiles_one_self_per_user
          on natal_profiles (user_id) where is_self = true
        """
    )
    op.execute(
        """
        alter table bookings
          add column if not exists natal_profile_id uuid
            references natal_profiles(id) on delete set null
        """
    )
    op.execute(
        "create index if not exists bookings_natal_profile_id_idx on bookings (natal_profile_id)"
    )


def downgrade() -> None:
    op.execute("alter table bookings drop column if exists natal_profile_id")
    op.execute("drop index if exists natal_profiles_one_self_per_user")
    op.execute("drop index if exists natal_profiles_user_id_idx")
    op.execute("drop table if exists natal_profiles cascade")
