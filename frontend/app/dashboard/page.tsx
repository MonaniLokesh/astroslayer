"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AccountPanel } from "@/components/dashboard/account-panel";
import { EmptyPanel } from "@/components/dashboard/empty-panel";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/auth/client";
import { getMe, listNatalProfiles, type NatalProfile, type Profile } from "@/lib/api";

function firstName(fullName: string | null): string | null {
  const token = fullName?.trim().split(/\s+/).filter(Boolean)[0];
  if (!token) return null;
  return token.charAt(0).toUpperCase() + token.slice(1);
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selfNatal, setSelfNatal] = useState<NatalProfile | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMe(), listNatalProfiles()])
      .then(([p, natal]) => {
        const self = natal.find((n) => n.is_self) ?? null;
        if (!p.full_name || !p.phone || !self) {
          router.replace("/complete-profile");
          return;
        }
        setProfile(p);
        setSelfNatal(self);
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
              "radial-gradient(ellipse 60% 70% at 80% 0%, rgba(201,160,102,0.2), transparent 60%), linear-gradient(180deg, #ebe6dc, hsl(40 22% 89%))",
          }}
        />
        <AmbientSky density={0.0003} />
        <Reveal className="relative z-10 mx-auto max-w-content">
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
          <AccountPanel profile={profile} natal={selfNatal} />
        </Reveal>

        <Stagger>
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
