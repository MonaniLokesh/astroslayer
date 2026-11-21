"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountPanel } from "@/components/dashboard/account-panel";
import { EmptyPanel } from "@/components/dashboard/empty-panel";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Starfield } from "@/components/motion/starfield";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/auth/client";
import { getMe, type Profile } from "@/lib/api";

function firstName(fullName: string | null): string | null {
  const token = fullName?.trim().split(/\s+/).filter(Boolean)[0];
  if (!token) return null;
  return token.charAt(0).toUpperCase() + token.slice(1);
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
    try {
      await logout();
    } catch {
      /* still clear local navigation */
    }
    router.replace("/");
    router.refresh();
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
          JWT_SECRET set.
        </p>
      </section>
    );
  }

  const welcome = firstName(profile.full_name);

  return (
    <>
      <header className="relative overflow-hidden border-b px-5 pb-12 pt-36 md:px-8 md:pb-14 md:pt-40">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 70% at 80% 0%, rgba(201,160,102,0.14), transparent 60%), linear-gradient(180deg, #0a0f16, hsl(215 33% 6%))",
          }}
        />
        <div aria-hidden="true" className="bg-grid mask-fade-y absolute inset-0 opacity-50" />
        <Starfield density={0.00025} meteors={false} />
        <Reveal className="relative mx-auto max-w-content">
          <p className="text-xs uppercase tracking-[0.22em] text-primary">Dashboard</p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-tight text-foreground md:text-5xl">
            Welcome back{welcome ? "," : ""}
            {welcome ? (
              <>
                {" "}
                <span className="text-primary">{welcome}</span>
              </>
            ) : null}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
            Your consultations and account details in one place.
          </p>
        </Reveal>
      </header>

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
                  <Link href="/services">Book a session</Link>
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
            <Link href="/services">Book a session</Link>
          </Button>
          <Button variant="outline" className="rounded-full" onClick={signOut}>
            Sign out
          </Button>
        </Reveal>
      </section>
    </>
  );
}
