"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  className?: string;
};

type Draft = { hour12: number; minute: number; period: "AM" | "PM" };

function parseValue(value?: string): Draft | null {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return null;
  const [h24, minute] = value.split(":").map(Number);
  if (Number.isNaN(h24) || Number.isNaN(minute)) return null;
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const hour12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return { hour12, minute, period };
}

function toValue({ hour12, minute, period }: Draft): string {
  let h24 = hour12 % 12;
  if (period === "PM") h24 += 12;
  return `${String(h24).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function formatLabel(value?: string): string {
  const parsed = parseValue(value);
  if (!parsed) return "Add birth time";
  return `${parsed.hour12}:${String(parsed.minute).padStart(2, "0")} ${parsed.period}`;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const selectClass =
  "mt-1 w-full min-w-0 appearance-none rounded-lg border border-input bg-background bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23666%22 stroke-width=%222%22%3E%3Cpath d=%22m6 9 6 6 6-6%22/%3E%3C/svg%3E')] bg-[length:0.75rem] bg-[right_0.6rem_center] bg-no-repeat py-2.5 pl-2 pr-7 text-center text-sm tabular-nums text-foreground outline-none ring-ring focus:ring-1";

export function BirthTimePicker({ value, onChange, onBlur, error, className }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const draftRef = useRef<Draft>({ hour12: 12, minute: 0, period: "AM" });
  const listId = useId();
  const [draft, setDraft] = useState<Draft>(() => parseValue(value) ?? { hour12: 12, minute: 0, period: "AM" });
  draftRef.current = draft;

  useEffect(() => {
    if (!open) return;
    setDraft(parseValue(value) ?? { hour12: 12, minute: 0, period: "AM" });
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    function commitAndClose() {
      onChange(toValue(draftRef.current));
      setOpen(false);
      onBlur?.();
    }
    function onPointer(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) commitAndClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") commitAndClose();
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onChange, onBlur]);

  return (
    <div ref={rootRef} className={cn("relative mt-1", className)}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          if (open) {
            onChange(toValue(draftRef.current));
            setOpen(false);
            onBlur?.();
            return;
          }
          setOpen(true);
        }}
        className={cn(
          "flex w-full items-center justify-between rounded-xl border bg-background px-3 py-2.5 text-left text-sm outline-none ring-ring focus:ring-1",
          error ? "border-destructive" : "border-input",
          value ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span>{formatLabel(value)}</span>
        <Clock className="size-4 shrink-0 text-primary" />
      </button>

      {open ? (
        <div
          id={listId}
          role="dialog"
          aria-label="Birth time"
          className="absolute left-0 z-40 mt-2 w-[min(100vw-2.5rem,20rem)] rounded-2xl border border-border bg-card p-4 shadow-xl sm:left-auto sm:right-0"
        >
          <p className="mb-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">Birth time</p>
          <div className="grid grid-cols-3 gap-3">
            <label className="block min-w-0 text-[10px] uppercase tracking-wider text-muted-foreground">
              Hour
              <select
                className={selectClass}
                value={draft.hour12}
                onChange={(e) => setDraft((d) => ({ ...d, hour12: Number(e.target.value) }))}
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, "0")}
                  </option>
                ))}
              </select>
            </label>
            <label className="block min-w-0 text-[10px] uppercase tracking-wider text-muted-foreground">
              Min
              <select
                className={selectClass}
                value={draft.minute}
                onChange={(e) => setDraft((d) => ({ ...d, minute: Number(e.target.value) }))}
              >
                {MINUTES.map((m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, "0")}
                  </option>
                ))}
              </select>
            </label>
            <label className="block min-w-0 text-[10px] uppercase tracking-wider text-muted-foreground">
              AM/PM
              <select
                className={cn(selectClass, "tracking-wide")}
                value={draft.period}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, period: e.target.value as "AM" | "PM" }))
                }
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </label>
          </div>
          <button
            type="button"
            className="mt-3 w-full rounded-full bg-primary px-3 py-2 text-xs font-medium text-primary-foreground"
            onClick={() => {
              onChange(toValue(draft));
              setOpen(false);
              onBlur?.();
            }}
          >
            Done
          </button>
        </div>
      ) : null}
    </div>
  );
}
