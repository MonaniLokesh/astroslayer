"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { DayPicker } from "react-day-picker";
import { format, parseISO } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { BirthDatePicker } from "@/components/booking/birth-date-picker";
import { BirthTimePicker } from "@/components/booking/birth-time-picker";
import { Button } from "@/components/ui/button";
import {
  createBooking,
  createPaymentOrder,
  getSlots,
  verifyPayment,
  type Booking,
  type SlotsResponse,
} from "@/lib/api";
import { formatInr } from "@/lib/format";
import type { Service } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";
import "react-day-picker/style.css";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const detailsSchema = z.object({
  birth_name: z.string().min(1, "Required"),
  birth_date: z.string().min(1, "Required"),
  birth_time: z.string().min(1, "Required"),
  birth_place: z.string().min(1, "Required"),
  question: z.string().optional(),
  mode: z.enum(["phone", "google_meet", "whatsapp_video"]),
  consent_given: z.boolean().refine((v) => v === true, "Consent is required"),
});

type DetailsForm = z.infer<typeof detailsSchema>;

type Step = "date" | "time" | "details" | "pay";

export function BookingWizard({ service }: { service: Service }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const [, startTransition] = useTransition();
  const [step, setStep] = useState<Step>("date");
  const [tz, setTz] = useState("Asia/Kolkata");
  const [month, setMonth] = useState(() => new Date());
  const [slotsData, setSlotsData] = useState<SlotsResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [holdLeft, setHoldLeft] = useState<number | null>(null);

  const form = useForm<DetailsForm>({
    resolver: zodResolver(detailsSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: {
      birth_name: "",
      birth_date: "",
      birth_time: "",
      birth_place: "",
      question: "",
      mode: (service.modes[0] as DetailsForm["mode"]) || "google_meet",
      consent_given: false,
    },
  });

  useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
      // Browsers sometimes report the legacy alias; normalize for consistency.
      setTz(detected === "Asia/Calcutta" ? "Asia/Kolkata" : detected);
    } catch {
      setTz("Asia/Kolkata");
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const start = new Date(month.getFullYear(), month.getMonth(), 1);
    const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const from = format(start, "yyyy-MM-dd");
    const to = format(end, "yyyy-MM-dd");
    let cancelled = false;
    setLoadingSlots(true);
    setError("");
    getSlots(service.id, from, to, tz)
      .then((data) => {
        if (cancelled) return;
        setSlotsData(data);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        setSlotsData(null);
        setError(err instanceof Error ? err.message : "Could not load slots");
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, month, service.id, tz]);

  useEffect(() => {
    if (!booking?.hold_expires_at) {
      setHoldLeft(null);
      return;
    }
    const tick = () => {
      const ms = new Date(booking.hold_expires_at!).getTime() - Date.now();
      setHoldLeft(Math.max(0, Math.floor(ms / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [booking]);

  const availableDays = useMemo(() => {
    if (!slotsData) return new Set<string>();
    return new Set(Object.keys(slotsData.slots));
  }, [slotsData]);

  const timesForDay = useMemo(() => {
    if (!selectedDate || !slotsData) return [];
    return slotsData.slots[selectedDate] ?? [];
  }, [selectedDate, slotsData]);

  const selectedDayDate = useMemo(
    () => (selectedDate ? parseISO(selectedDate) : undefined),
    [selectedDate],
  );

  const isDayDisabled = useMemo(
    () => (d: Date) => !availableDays.has(format(d, "yyyy-MM-dd")),
    [availableDays],
  );

  async function requireAuth(nextPath: string) {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      router.push(`/login?next=${encodeURIComponent(nextPath)}`);
      return false;
    }
    return true;
  }

  async function goToDetails() {
    if (!selectedSlot) return;
    const ok = await requireAuth(`/book/${service.slug}`);
    if (!ok) return;
    setStep("details");
  }

  async function onDetailsSubmit(values: DetailsForm) {
    if (!selectedSlot) return;
    const ok = await requireAuth(`/book/${service.slug}`);
    if (!ok) return;
    setBusy(true);
    setError("");
    try {
      const created = await createBooking({
        service_id: service.id,
        start_at: selectedSlot,
        mode: values.mode,
        client_timezone: tz,
        birth_name: values.birth_name,
        birth_date: values.birth_date,
        birth_time: values.birth_time,
        birth_place: values.birth_place,
        question: values.question?.trim() || null,
        consent_given: true,
      });
      setBooking(created);
      setStep("pay");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not hold slot");
    } finally {
      setBusy(false);
    }
  }

  async function startPayment() {
    if (!booking) return;
    const ok = await requireAuth(`/book/${service.slug}`);
    if (!ok) return;
    setBusy(true);
    setError("");
    try {
      const order = await createPaymentOrder(booking.id);
      if (!window.Razorpay) {
        throw new Error("Razorpay script not loaded yet — wait a moment and retry");
      }
      const rzp = new window.Razorpay({
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "AstroSlayer",
        description: service.name,
        order_id: order.order_id,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await verifyPayment(response);
            router.push(`/book/success?id=${booking.id}`);
          } catch (err) {
            setError(err instanceof Error ? err.message : "Payment verification failed");
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
        theme: { color: "#c9a066" },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment");
      setBusy(false);
    }
  }

  const steps: Step[] = ["date", "time", "details", "pay"];
  const stepIndex = steps.indexOf(step);

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 md:px-8">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
        onLoad={() => setRazorpayReady(true)}
      />

      <p className="text-xs uppercase tracking-[0.22em] text-primary">Book a session</p>
      <h1 className="mt-2 font-display text-4xl text-foreground md:text-5xl">{service.name}</h1>
      <p className="mt-2 text-muted-foreground">
        {service.duration_min} min · {formatInr(service.price_inr)}
      </p>

      <ol className="mt-8 flex gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        {["Date", "Time", "Details", "Pay"].map((label, i) => (
          <li
            key={label}
            className={cn(
              "rounded-full border px-3 py-1",
              i === stepIndex ? "border-primary text-primary" : "border-border",
            )}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {error ? (
        <p className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {step === "date" ? (
        <div className="mt-8 rounded-2xl border border-border bg-card p-4 md:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Pick a day with availability</p>
            <label className="text-xs text-muted-foreground">
              Timezone{" "}
              <input
                value={tz}
                onChange={(e) => setTz(e.target.value)}
                className="ml-2 rounded-lg border border-input bg-background px-2 py-1 text-foreground"
              />
            </label>
          </div>
          {!hydrated || loadingSlots ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Loading calendar…
            </p>
          ) : (
            <DayPicker
              mode="single"
              month={month}
              onMonthChange={setMonth}
              selected={selectedDayDate}
              onSelect={(d) => {
                if (!d) return;
                const key = format(d, "yyyy-MM-dd");
                if (!availableDays.has(key)) return;
                setSelectedDate(key);
                setSelectedSlot(null);
                startTransition(() => setStep("time"));
              }}
              disabled={isDayDisabled}
              className="mx-auto text-foreground [--rdp-accent-color:theme(colors.primary.DEFAULT)]"
            />
          )}
        </div>
      ) : null}

      {step === "time" ? (
        <div className="mt-8 space-y-4">
          <Button variant="ghost" size="sm" onClick={() => setStep("date")} className="rounded-full">
            <ArrowLeft /> {selectedDate}
          </Button>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {timesForDay.map((iso) => {
              const label = formatInTimeZone(parseISO(iso), tz, "h:mm a");
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedSlot(iso)}
                  className={cn(
                    "rounded-xl border px-3 py-3 text-sm transition",
                    selectedSlot === iso
                      ? "border-primary bg-primary/15 text-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <Button
            className="rounded-full"
            disabled={!selectedSlot}
            onClick={goToDetails}
          >
            Continue <ArrowRight />
          </Button>
        </div>
      ) : null}

      {step === "details" ? (
        <form onSubmit={form.handleSubmit(onDetailsSubmit)} className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
          <Button type="button" variant="ghost" size="sm" onClick={() => setStep("time")} className="rounded-full">
            <ArrowLeft /> Change time
          </Button>
          {selectedSlot ? (
            <p className="text-sm text-muted-foreground">
              {formatInTimeZone(parseISO(selectedSlot), tz, "EEE, d MMM yyyy · h:mm a zzz")}
            </p>
          ) : null}

          <Field label="Birth name" required error={form.formState.errors.birth_name?.message}>
            <input className={inputClass} {...form.register("birth_name")} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="text-sm">
              <FieldLabel required>Birth date</FieldLabel>
              <Controller
                control={form.control}
                name="birth_date"
                render={({ field }) => (
                  <BirthDatePicker
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={Boolean(form.formState.errors.birth_date)}
                  />
                )}
              />
              {form.formState.errors.birth_date ? (
                <span className="mt-1 block text-xs text-destructive">
                  {form.formState.errors.birth_date.message}
                </span>
              ) : null}
            </div>
            <div className="text-sm">
              <FieldLabel required>Birth time</FieldLabel>
              <Controller
                control={form.control}
                name="birth_time"
                render={({ field }) => (
                  <BirthTimePicker
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={Boolean(form.formState.errors.birth_time)}
                  />
                )}
              />
              {form.formState.errors.birth_time ? (
                <span className="mt-1 block text-xs text-destructive">
                  {form.formState.errors.birth_time.message}
                </span>
              ) : null}
            </div>
          </div>
          <Field label="Birth place" required error={form.formState.errors.birth_place?.message}>
            <input className={inputClass} {...form.register("birth_place")} />
          </Field>
          <Field label="What do you want to ask? (optional)">
            <textarea className={cn(inputClass, "min-h-24")} {...form.register("question")} />
          </Field>
          <Field label="Consultation mode" required>
            <select className={inputClass} {...form.register("mode")}>
              {service.modes.map((m) => (
                <option key={m} value={m}>
                  {m.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-start gap-3 text-sm text-muted-foreground">
            <input type="checkbox" className="mt-1" {...form.register("consent_given")} />
            <span>
              I consent to processing my birth details for this consultation (privacy policy).
              <RequiredMark />
            </span>
          </label>
          {form.formState.errors.consent_given ? (
            <p className="text-xs text-destructive">{form.formState.errors.consent_given.message}</p>
          ) : null}

          <Button type="submit" className="rounded-full" disabled={busy}>
            {busy ? <Loader2 className="animate-spin" /> : null}
            Hold slot & continue to pay
          </Button>
        </form>
      ) : null}

      {step === "pay" && booking ? (
        <div className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display text-2xl">Pay to confirm</h2>
          <p className="text-sm text-muted-foreground">
            {formatInTimeZone(parseISO(booking.start_at), tz, "EEE, d MMM yyyy · h:mm a")}
          </p>
          <p className="font-display text-3xl text-foreground">
            {formatInr(booking.price_inr ?? service.price_inr)}
          </p>
          {holdLeft !== null ? (
            <p className="text-sm text-primary">
              Slot held for {Math.floor(holdLeft / 60)}:{String(holdLeft % 60).padStart(2, "0")}
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            UPI, UPI QR, cards via Razorpay Standard Checkout.
            {!razorpayReady ? " Loading checkout…" : null}
          </p>
          <Button
            className="rounded-full"
            disabled={busy || holdLeft === 0}
            onClick={startPayment}
          >
            {busy ? <Loader2 className="animate-spin" /> : null}
            Pay now
          </Button>
        </div>
      ) : null}
    </div>
  );
}

const inputClass =
  "mt-1 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none ring-ring focus:ring-1";

function RequiredMark() {
  return (
    <span className="ml-0.5 text-primary" aria-hidden="true">
      *
    </span>
  );
}

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <span className="text-muted-foreground">
      {children}
      {required ? <RequiredMark /> : null}
    </span>
  );
}

function Field({
  label,
  required,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <FieldLabel required={required}>{label}</FieldLabel>
      {children}
      {error ? <span className="mt-1 block text-xs text-destructive">{error}</span> : null}
    </label>
  );
}
