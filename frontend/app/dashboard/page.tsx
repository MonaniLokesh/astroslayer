"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getMe, type Profile } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMe()
      .then((p) => {
        if (!p.full_name || !p.phone) {
          router.replace("/complete-profile");
          return;
        }
        setProfile(p);
      })
      .catch((err: Error) => setError(err.message));
  }, [router]);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/");
  }

  return (
    <section className="mx-auto min-h-[100svh] max-w-content px-5 pb-20 pt-28 md:px-8">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Client dashboard</p>
      <h1 className="mt-3 font-display text-4xl md:text-5xl">Your consultations</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Booking history and package credits arrive in the next milestone. You are signed in.
      </p>

      {error ? (
        <p className="mt-6 text-sm text-destructive">
          {error}. Ensure the backend has DATABASE_URL and SUPABASE_JWT_SECRET set.
        </p>
      ) : null}

      {profile ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <p className="font-display text-2xl">{profile.full_name}</p>
          <p className="mt-2 text-sm text-muted-foreground">{profile.email}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {profile.phone} · {profile.timezone}
          </p>
          <p className="mt-4 text-xs uppercase tracking-wider text-primary">Role: {profile.role}</p>
        </div>
      ) : !error ? (
        <p className="mt-10 text-muted-foreground">Loading…</p>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild className="rounded-full">
          <Link href="/book/birth-chart">Book a session</Link>
        </Button>
        <Button variant="outline" className="rounded-full" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </section>
  );
}
