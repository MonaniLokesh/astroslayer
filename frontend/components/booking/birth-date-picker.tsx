"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { format, parseISO, startOfDay } from "date-fns";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/utils";
import "react-day-picker/style.css";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: boolean;
  className?: string;
};

const START_MONTH = new Date(1920, 0);
const DEFAULT_MONTH = new Date(1995, 0);
const TODAY = startOfDay(new Date());
const END_MONTH = new Date(TODAY.getFullYear(), TODAY.getMonth());
const DISABLED_AFTER = { after: TODAY };

const pickerClassNames = {
  dropdowns: "rdp-dropdowns flex justify-center gap-2 mb-2",
  dropdown_root:
    "rdp-dropdown_root relative inline-flex items-center rounded-lg border border-input bg-background px-2.5 py-1.5 text-sm text-foreground",
  dropdown:
    "rdp-dropdown absolute inset-0 z-10 w-full cursor-pointer opacity-0 appearance-none",
  caption_label: "rdp-caption_label relative z-[1] inline-flex items-center gap-1 text-sm",
  months_dropdown: "rdp-months_dropdown min-w-[7.5rem]",
  years_dropdown: "rdp-years_dropdown min-w-[4.75rem]",
} as const;

export function BirthDatePicker({ value, onChange, onBlur, error, className }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const selected = useMemo(() => (value ? parseISO(value) : undefined), [value]);
  const label = selected ? format(selected, "d MMM yyyy") : "Pick birth date";

  useEffect(() => {
    if (!open) return;
    function onPointer(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        onBlur?.();
      }
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onBlur]);

  return (
    <div ref={rootRef} className={cn("relative mt-1", className)}>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          if (open) {
            setOpen(false);
            onBlur?.();
            return;
          }
          setOpen(true);
        }}
        className={cn(
          "flex w-full items-center justify-between rounded-xl border bg-background px-3 py-2.5 text-left text-sm outline-none ring-ring focus:ring-1",
          error ? "border-destructive" : "border-input",
          selected ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <span>{label}</span>
        <CalendarDays className="size-4 shrink-0 text-primary" />
      </button>

      {open ? (
        <div
          id={listId}
          role="dialog"
          aria-label="Birth date"
          className="absolute left-0 z-40 mt-2 w-[min(100vw-2.5rem,20.5rem)] rounded-2xl border border-border bg-card p-3 shadow-xl contain-layout contain-paint"
        >
          <DayPicker
            mode="single"
            selected={selected}
            defaultMonth={selected ?? DEFAULT_MONTH}
            startMonth={START_MONTH}
            endMonth={END_MONTH}
            captionLayout="dropdown"
            disabled={DISABLED_AFTER}
            onSelect={(d) => {
              if (!d) return;
              onChange(format(d, "yyyy-MM-dd"));
              setOpen(false);
              onBlur?.();
            }}
            className="mx-auto text-foreground [--rdp-accent-color:theme(colors.primary.DEFAULT)] [--rdp-accent-background-color:hsl(var(--primary)/0.18)]"
            classNames={pickerClassNames}
          />
        </div>
      ) : null}
    </div>
  );
}
