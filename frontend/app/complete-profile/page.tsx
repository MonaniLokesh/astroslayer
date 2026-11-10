"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getMe, updateMe } from "@/lib/api";

export default function CompleteProfilePage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMe()
      .then((profile) => {
        if (profile.full_name && profile.phone) {
          router.replace("/dashboard");
          return;
        }
        setFullName(profile.full_name || "");
        setPhone(profile.phone || "");
        setTimezone(profile.timezone || "Asia/Kolkata");
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, [router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await updateMe({ full_name: fullName.trim(), phone: phone.trim(), timezone });
      router.replace("/dashboard");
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

  return (
    <section className="flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-border bg-card/80 p-8 backdrop-blur"
      >
        <p className="text-xs uppercase tracking-[0.22em] text-primary">Almost there</p>
        <h1 className="font-display text-3xl">Complete your profile</h1>
        <p className="text-sm text-muted-foreground">
          We need your name and WhatsApp number before booking.
        </p>

        <label className="block text-sm text-muted-foreground" htmlFor="full_name">
          Full name
        </label>
        <input
          id="full_name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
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
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
        />

        <label className="block text-sm text-muted-foreground" htmlFor="timezone">
          Timezone
        </label>
        <input
          id="timezone"
          required
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
        />

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <Button type="submit" className="w-full rounded-full" disabled={saving}>
          {saving ? "Saving…" : "Continue"}
        </Button>
      </form>
    </section>
  );
}
