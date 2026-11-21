"""App-owned auth: users table; profiles FK no longer auth.users.

Revision ID: 0003
Revises: 0002
Create Date: 2026-11-19
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0003"
down_revision: Union[str, None] = "0002"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        create table if not exists users (
          id uuid primary key default gen_random_uuid(),
          email text not null,
          password_hash text,
          google_sub text,
          email_verified boolean not null default false,
          created_at timestamptz not null default now(),
          updated_at timestamptz not null default now(),
          constraint users_email_key unique (email),
          constraint users_google_sub_key unique (google_sub)
        )
        """
    )
    op.execute("create index if not exists users_email_idx on users (email)")
    op.execute(
        """
        insert into users (id, email, password_hash, google_sub, email_verified, created_at, updated_at)
        select
          p.id,
          lower(coalesce(nullif(trim(p.email), ''), p.id::text || '@migrated.local')),
          null,
          null,
          true,
          coalesce(p.created_at, now()),
          now()
        from profiles p
        on conflict (id) do nothing
        """
    )
    op.execute("drop trigger if exists on_auth_user_created on auth.users")
    op.execute("drop function if exists handle_new_user()")
    op.execute("alter table profiles drop constraint if exists profiles_id_fkey")
    op.execute(
        """
        alter table profiles
          add constraint profiles_id_fkey
          foreign key (id) references users(id) on delete cascade
        """
    )


def downgrade() -> None:
    op.execute("alter table profiles drop constraint if exists profiles_id_fkey")
    op.execute(
        """
        alter table profiles
          add constraint profiles_id_fkey
          foreign key (id) references auth.users(id) on delete cascade
        """
    )
    op.execute(
        """
        create or replace function handle_new_user() returns trigger as $$
        begin
          insert into public.profiles (id, email, full_name)
          values (new.id, new.email, new.raw_user_meta_data->>'full_name')
          on conflict (id) do nothing;
          return new;
        end; $$ language plpgsql security definer
        """
    )
    op.execute("drop trigger if exists on_auth_user_created on auth.users")
    op.execute(
        """
        create trigger on_auth_user_created
          after insert on auth.users
          for each row execute function handle_new_user()
        """
    )
    op.execute("drop table if exists users")
