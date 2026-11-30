"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BirthDatePicker } from "@/components/booking/birth-date-picker";
import { BirthTimePicker } from "@/components/booking/birth-time-picker";
import { Button } from "@/components/ui/button";
import {
  getMe,
  listNatalProfiles,
  updateMe,
  upsertSelfNatalProfile,
} from "@/lib/api";
import { cn } from "@/lib/utils";

const birthSchema = z.object({
  birth_name: z.string().min(1, "Required"),
  birth_date: z.string().min(1, "Required"),
  birth_time: z.string().min(1, "Required"),
  birth_place: z.string().min(1, "Required"),
});

type BirthForm = z.infer<typeof birthSchema>;

const inputClass =
  "w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1";

function CompleteProfileForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [needsContact, setNeedsContact] = useState(true);

  const birthForm = useForm<BirthForm>({
    resolver: zodResolver(birthSchema),
    defaultValues: {
      birth_name: "",
      birth_date: "",
      birth_time: "",
      birth_place: "",
    },
  });

  useEffect(() => {
    Promise.all([getMe(), listNatalProfiles()])
      .then(([profile, natal]) => {
        const self = natal.find((p) => p.is_self);
        const contactOk = Boolean(profile.full_name && profile.phone);
        if (contactOk && self) {
          router.replace(nextPath.startsWith("/") ? nextPath : "/dashboard");
          return;
        }
        setNeedsContact(!contactOk);
        setFullName(profile.full_name || "");
        setPhone(profile.phone || "");
        setTimezone(profile.timezone || "Asia/Kolkata");
        if (self) {
          birthForm.reset({
            birth_name: self.birth_name,
            birth_date: self.birth_date,
            birth_time: self.birth_time?.slice(0, 5) || "",
            birth_place: self.birth_place,
          });
        } else if (profile.full_name) {
          birthForm.setValue("birth_name", profile.full_name);
        }
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  }, [router, nextPath]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const valid = await birthForm.trigger();
    if (!valid) return;
    if (needsContact && (!fullName.trim() || !phone.trim())) {
      setError("Name and phone are required");
      return;
    }

    setSaving(true);
    setError("");
    try {
      if (needsContact) {
        await updateMe({
          full_name: fullName.trim(),
          phone: phone.trim(),
          timezone,
        });
      }
      const values = birthForm.getValues();
      await upsertSelfNatalProfile({
        birth_name: values.birth_name.trim(),
        birth_date: values.birth_date,
        birth_time: values.birth_time,
        birth_place: values.birth_place.trim(),
      });
      router.replace(nextPath.startsWith("/") ? nextPath : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section className="flex min-h-[100svh] items-center justify-center px-5 pt-28 text-muted-foreground">
        Loading profile…
      </section>
    );
  }

  const birthErrors = birthForm.formState.errors;

  return (
    <section className="flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card/80 p-8 backdrop-blur"
      >
        <p className="text-xs uppercase tracking-[0.22em] text-primary">Almost there</p>
        <h1 className="font-display text-3xl">Complete your profile</h1>
        <p className="text-sm text-muted-foreground">
          {needsContact
            ? "Add your contact and birth details once — booking will reuse them."
            : "Add your birth details once so booking is faster next time."}
        </p>

        {needsContact ? (
          <>
            <label className="block text-sm text-muted-foreground" htmlFor="full_name">
              Full name
            </label>
            <input
              id="full_name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
            />

            <label className="block text-sm text-muted-foreground" htmlFor="phone">
              Phone (WhatsApp)
            </label>
            <input
              id="phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91…"
              className={inputClass}
            />

            <label className="block text-sm text-muted-foreground" htmlFor="timezone">
              Timezone
            </label>
            <input
              id="timezone"
              required
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className={inputClass}
            />
          </>
        ) : null}

        <div className="border-t border-border pt-4">
          <p className="mb-3 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Birth details
          </p>

          <label className="mb-1 block text-sm text-muted-foreground" htmlFor="birth_name">
            Birth name
          </label>
          <input
            id="birth_name"
            className={inputClass}
            {...birthForm.register("birth_name")}
          />
          {birthErrors.birth_name ? (
            <p className="mt-1 text-xs text-destructive">{birthErrors.birth_name.message}</p>
          ) : null}

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1 block text-sm text-muted-foreground">Birth date</span>
              <Controller
                control={birthForm.control}
                name="birth_date"
                render={({ field }) => (
                  <BirthDatePicker
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={Boolean(birthErrors.birth_date)}
                  />
                )}
              />
              {birthErrors.birth_date ? (
                <p className="mt-1 text-xs text-destructive">{birthErrors.birth_date.message}</p>
              ) : null}
            </div>
            <div>
              <span className="mb-1 block text-sm text-muted-foreground">Birth time</span>
              <Controller
                control={birthForm.control}
                name="birth_time"
                render={({ field }) => (
                  <BirthTimePicker
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={Boolean(birthErrors.birth_time)}
                  />
                )}
              />
              {birthErrors.birth_time ? (
                <p className="mt-1 text-xs text-destructive">{birthErrors.birth_time.message}</p>
              ) : null}
            </div>
          </div>

          <label className="mb-1 mt-3 block text-sm text-muted-foreground" htmlFor="birth_place">
            Birth place
          </label>
          <input
            id="birth_place"
            className={cn(inputClass)}
            {...birthForm.register("birth_place")}
          />
          {birthErrors.birth_place ? (
            <p className="mt-1 text-xs text-destructive">{birthErrors.birth_place.message}</p>
          ) : null}
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button type="submit" className="w-full rounded-full" disabled={saving}>
          {saving ? "Saving…" : "Continue"}
        </Button>
      </form>
    </section>
  );
}

export default function CompleteProfilePage() {
  return (
    <Suspense
      fallback={
        <section className="flex min-h-[100svh] items-center justify-center px-5 pt-28 text-muted-foreground">
          Loading profile…
        </section>
      }
    >
      <CompleteProfileForm />
    </Suspense>
  );
}
