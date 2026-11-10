"""Pure slot generation — no DB I/O inside the core algorithm."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone
from zoneinfo import ZoneInfo


@dataclass(frozen=True)
class AvailabilityWindow:
    weekday: int  # 0=Mon ... 6=Sun
    start: time
    end: time


@dataclass(frozen=True)
class AvailabilityExceptionData:
    on_date: date
    is_blocked: bool
    start: time | None = None
    end: time | None = None


@dataclass(frozen=True)
class BusyInterval:
    start: datetime  # UTC aware
    end: datetime


@dataclass(frozen=True)
class SlotSettings:
    timezone: str = "Asia/Kolkata"
    slot_step_min: int = 30
    buffer_min: int = 10
    min_notice_hours: int = 12
    max_advance_days: int = 60


def _combine_local(d: date, t: time, tz: ZoneInfo) -> datetime:
    return datetime(d.year, d.month, d.day, t.hour, t.minute, t.second, tzinfo=tz)


def _windows_for_day(
    d: date,
    rules: list[AvailabilityWindow],
    exceptions: list[AvailabilityExceptionData],
) -> list[tuple[time, time]]:
    day_exceptions = [e for e in exceptions if e.on_date == d]
    for exc in day_exceptions:
        if exc.is_blocked and exc.start is None and exc.end is None:
            return []

    windows: list[tuple[time, time]] = [
        (r.start, r.end) for r in rules if r.weekday == d.weekday()
    ]

    for exc in day_exceptions:
        if not exc.is_blocked and exc.start and exc.end:
            windows.append((exc.start, exc.end))

    for exc in day_exceptions:
        if exc.is_blocked and exc.start and exc.end:
            windows = _subtract_range(windows, exc.start, exc.end)

    return [(s, e) for s, e in windows if e > s]


def _subtract_range(
    windows: list[tuple[time, time]], block_start: time, block_end: time
) -> list[tuple[time, time]]:
    result: list[tuple[time, time]] = []
    for start, end in windows:
        if block_end <= start or block_start >= end:
            result.append((start, end))
            continue
        if start < block_start:
            result.append((start, block_start))
        if block_end < end:
            result.append((block_end, end))
    return result


def _overlaps(a_start: datetime, a_end: datetime, b_start: datetime, b_end: datetime) -> bool:
    return a_start < b_end and b_start < a_end


def generate_slots(
    *,
    range_start: date,
    range_end: date,
    duration_min: int,
    settings: SlotSettings,
    rules: list[AvailabilityWindow],
    exceptions: list[AvailabilityExceptionData],
    busy: list[BusyInterval],
    now_utc: datetime | None = None,
) -> dict[str, list[str]]:
    """
    Returns { "YYYY-MM-DD": ["2026-11-11T04:30:00+00:00", ...] } in UTC ISO.
    Keys are calendar dates in the astrologer timezone.
    """
    tz = ZoneInfo(settings.timezone)
    now = now_utc or datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)

    min_start = now + timedelta(hours=settings.min_notice_hours)
    max_start = now + timedelta(days=settings.max_advance_days)
    buffer = timedelta(minutes=settings.buffer_min)
    step = timedelta(minutes=settings.slot_step_min)
    duration = timedelta(minutes=duration_min)

    expanded_busy = [
        BusyInterval(start=b.start - buffer, end=b.end + buffer) for b in busy
    ]

    out: dict[str, list[str]] = {}
    day = range_start
    while day <= range_end:
        windows = _windows_for_day(day, rules, exceptions)
        day_slots: list[str] = []
        for win_start, win_end in windows:
            cursor = _combine_local(day, win_start, tz)
            window_end = _combine_local(day, win_end, tz)
            while cursor + duration <= window_end:
                slot_end = cursor + duration
                utc_start = cursor.astimezone(timezone.utc)
                utc_end = slot_end.astimezone(timezone.utc)
                if utc_start >= min_start and utc_start <= max_start:
                    blocked = any(
                        _overlaps(utc_start, utc_end, b.start, b.end) for b in expanded_busy
                    )
                    if not blocked:
                        day_slots.append(utc_start.isoformat().replace("+00:00", "Z"))
                cursor += step
        if day_slots:
            out[day.isoformat()] = day_slots
        day += timedelta(days=1)
    return out
