"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMe, type Profile } from "@/lib/api";

export default function AdminPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getMe()
      .then((p) => {
        if (p.role !== "admin") {
          setError("Admin access required. Promote your user in Supabase SQL.");
          return;
        }
        setProfile(p);
      })
      .catch((err: Error) => setError(err.message));
  }, [router]);

  return (
    <section className="mx-auto min-h-[100svh] max-w-content px-5 pb-20 pt-28 md:px-8">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Admin</p>
      <h1 className="mt-3 font-display text-4xl md:text-5xl">Practice desk</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Availability, bookings, and services management land in M5. This gate confirms admin auth.
      </p>

      {error ? <p className="mt-8 text-sm text-destructive">{error}</p> : null}
      {profile ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <p className="font-display text-2xl">Signed in as {profile.full_name || profile.email}</p>
          <p className="mt-2 text-sm text-muted-foreground">Admin role verified.</p>
        </div>
      ) : null}
    </section>
  );
}
