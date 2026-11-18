"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountPanel } from "@/components/dashboard/account-panel";
import { EmptyPanel } from "@/components/dashboard/empty-panel";
import { PageHeader } from "@/components/marketing/page-header";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { getMe, type Profile } from "@/lib/api";
import { createClient } from "@/lib/supabase/client";

function firstName(fullName: string | null): string | null {
  const token = fullName?.trim().split(/\s+/).filter(Boolean)[0];
  return token || null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMe()
      .then((p) => {
        if (!p.full_name || !p.phone) {
          router.replace("/complete-profile");
          return;
        }
        setProfile(p);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, [router]);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/");
  }

  if (loading) {
    return (
      <section className="flex min-h-[100svh] items-center justify-center px-5 pt-28 text-muted-foreground">
        Loading your dashboard…
      </section>
    );
  }

  if (error || !profile) {
    return (
      <section className="mx-auto min-h-[100svh] max-w-content px-5 pb-20 pt-28 md:px-8">
        <p className="text-sm text-destructive">
          {error || "Could not load profile"}. Ensure the backend has DATABASE_URL and
          SUPABASE_JWT_SECRET set.
        </p>
      </section>
    );
  }

  const welcome = firstName(profile.full_name);
  const title = welcome ? `Welcome back, ${welcome}` : "Welcome back";

  return (
    <>
      <PageHeader
        eyebrow="Client dashboard"
        title={title}
        description="Your consultations live here. Booking history and package credits arrive in the next milestone."
      />

      <section className="mx-auto max-w-content space-y-8 px-5 py-12 md:px-8 md:py-16">
        <Reveal>
          <AccountPanel profile={profile} />
        </Reveal>

        <Stagger className="grid gap-4 md:grid-cols-2">
          <StaggerItem>
            <EmptyPanel
              title="Upcoming sessions"
              body="Confirmed bookings will show here with time, mode, and join details."
              action={
                <Button asChild size="sm" className="rounded-full">
                  <Link href="/book/birth-chart">Book a session</Link>
                </Button>
              }
            />
          </StaggerItem>
          <StaggerItem>
            <EmptyPanel
              title="Package credits"
              body="Active packages and remaining credits will appear here once packages ship."
            />
          </StaggerItem>
        </Stagger>

        <Reveal delay={0.08} className="flex flex-wrap gap-3">
          <Button asChild className="rounded-full">
            <Link href="/book/birth-chart">Book a session</Link>
          </Button>
          <Button variant="outline" className="rounded-full" onClick={signOut}>
            Sign out
          </Button>
        </Reveal>
      </section>
    </>
  );
}
