"""Initial schema (TRD §5) + RLS + profile trigger.

Revision ID: 0001
Revises:
Create Date: 2026-11-10
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        create extension if not exists btree_gist;
        create extension if not exists pgcrypto;

        do $$ begin
          create type booking_status as enum
            ('pending_payment','confirmed','cancelled','completed','no_show','expired');
        exception when duplicate_object then null; end $$;

        do $$ begin
          create type payment_status as enum
            ('created','paid','failed','refunded','partially_refunded');
        exception when duplicate_object then null; end $$;

        do $$ begin
          create type consult_mode as enum ('phone','google_meet','whatsapp_video');
        exception when duplicate_object then null; end $$;

        do $$ begin
          create type user_role as enum ('client','admin');
        exception when duplicate_object then null; end $$;

        create table if not exists profiles (
          id uuid primary key references auth.users(id) on delete cascade,
          email text,
          full_name text,
          phone text,
          timezone text default 'Asia/Kolkata',
          role user_role not null default 'client',
          created_at timestamptz default now()
        );

        create or replace function handle_new_user() returns trigger as $$
        begin
          insert into public.profiles (id, email, full_name)
          values (new.id, new.email, new.raw_user_meta_data->>'full_name')
          on conflict (id) do nothing;
          return new;
        end; $$ language plpgsql security definer;

        drop trigger if exists on_auth_user_created on auth.users;
        create trigger on_auth_user_created
          after insert on auth.users
          for each row execute function handle_new_user();

        create table if not exists services (
          id uuid primary key default gen_random_uuid(),
          slug text unique not null,
          name text not null,
          description text,
          duration_min int not null check (duration_min > 0),
          price_inr int not null check (price_inr >= 0),
          price_usd int,
          modes consult_mode[] not null default '{phone}',
          is_active boolean default true,
          sort_order int default 0,
          created_at timestamptz default now()
        );

        create table if not exists packages (
          id uuid primary key default gen_random_uuid(),
          name text not null,
          description text,
          service_id uuid references services(id),
          session_count int not null check (session_count > 0),
          validity_days int not null default 90,
          price_inr int not null,
          is_active boolean default true,
          sort_order int default 0
        );

        create table if not exists availability_rules (
          id uuid primary key default gen_random_uuid(),
          weekday smallint not null check (weekday between 0 and 6),
          start_time time not null,
          end_time time not null check (end_time > start_time),
          is_active boolean default true
        );

        create table if not exists availability_exceptions (
          id uuid primary key default gen_random_uuid(),
          date date not null,
          is_blocked boolean not null default true,
          start_time time,
          end_time time,
          note text
        );

        create table if not exists settings (
          id int primary key default 1 check (id = 1),
          timezone text default 'Asia/Kolkata',
          slot_step_min int default 30,
          buffer_min int default 10,
          min_notice_hours int default 12,
          max_advance_days int default 60,
          hold_minutes int default 10,
          cancel_window_hours int default 12,
          whatsapp_number text,
          business_name text,
          gstin text,
          email text,
          tagline text
        );
        insert into settings (id) values (1) on conflict (id) do nothing;

        create table if not exists user_packages (
          id uuid primary key default gen_random_uuid(),
          user_id uuid not null references profiles(id),
          package_id uuid not null references packages(id),
          sessions_total int not null,
          sessions_used int not null default 0,
          expires_at timestamptz,
          status text not null default 'pending_payment',
          created_at timestamptz default now(),
          check (sessions_used <= sessions_total)
        );

        create table if not exists bookings (
          id uuid primary key default gen_random_uuid(),
          user_id uuid not null references profiles(id),
          service_id uuid not null references services(id),
          user_package_id uuid references user_packages(id),
          start_at timestamptz not null,
          end_at timestamptz not null,
          status booking_status not null default 'pending_payment',
          mode consult_mode not null,
          meeting_link text,
          client_timezone text,
          birth_name text not null,
          birth_date date not null,
          birth_time time,
          birth_place text not null,
          question text,
          consent_given boolean not null default false,
          admin_notes text,
          hold_expires_at timestamptz,
          reschedule_count int default 0,
          reminder_24h_sent boolean default false,
          reminder_1h_sent boolean default false,
          created_at timestamptz default now(),
          check (end_at > start_at)
        );

        do $$ begin
          alter table bookings add constraint no_overlapping_bookings
            exclude using gist (
              tstzrange(start_at, end_at) with &&
            ) where (status in ('pending_payment','confirmed'));
        exception when duplicate_object then null; end $$;

        create index if not exists bookings_user_start_idx on bookings (user_id, start_at desc);
        create index if not exists bookings_status_start_idx on bookings (status, start_at);

        create table if not exists payments (
          id uuid primary key default gen_random_uuid(),
          user_id uuid not null references profiles(id),
          purpose text not null check (purpose in ('booking','package')),
          booking_id uuid references bookings(id),
          user_package_id uuid references user_packages(id),
          amount int not null,
          currency text not null default 'INR',
          status payment_status not null default 'created',
          razorpay_order_id text unique not null,
          razorpay_payment_id text unique,
          razorpay_refund_id text,
          refunded_amount int default 0,
          raw_event jsonb,
          created_at timestamptz default now(),
          paid_at timestamptz
        );

        create table if not exists webhook_events (
          id text primary key,
          type text,
          received_at timestamptz default now()
        );

        create table if not exists testimonials (
          id uuid primary key default gen_random_uuid(),
          name text not null,
          location text,
          text text not null,
          rating smallint check (rating between 1 and 5),
          is_published boolean default false,
          sort_order int default 0
        );

        alter table profiles enable row level security;
        alter table services enable row level security;
        alter table packages enable row level security;
        alter table availability_rules enable row level security;
        alter table availability_exceptions enable row level security;
        alter table settings enable row level security;
        alter table bookings enable row level security;
        alter table user_packages enable row level security;
        alter table payments enable row level security;
        alter table webhook_events enable row level security;
        alter table testimonials enable row level security;
        """
    )


def downgrade() -> None:
    op.execute(
        """
        drop table if exists payments cascade;
        drop table if exists webhook_events cascade;
        drop table if exists bookings cascade;
        drop table if exists user_packages cascade;
        drop table if exists testimonials cascade;
        drop table if exists availability_exceptions cascade;
        drop table if exists availability_rules cascade;
        drop table if exists packages cascade;
        drop table if exists services cascade;
        drop table if exists settings cascade;
        drop trigger if exists on_auth_user_created on auth.users;
        drop function if exists handle_new_user();
        drop table if exists profiles cascade;
        drop type if exists booking_status;
        drop type if exists payment_status;
        drop type if exists consult_mode;
        drop type if exists user_role;
        """
    )
