"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatInTimeZone } from "date-fns-tz";
import { parseISO } from "date-fns";
import { AccountPanel } from "@/components/dashboard/account-panel";
import { EmptyPanel } from "@/components/dashboard/empty-panel";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { logout } from "@/lib/auth/client";
import {
  getMe,
  listMyBookings,
  listNatalProfiles,
  type Booking,
  type NatalProfile,
  type Profile,
} from "@/lib/api";

function firstName(fullName: string | null): string | null {
  const token = fullName?.trim().split(/\s+/).filter(Boolean)[0];
  if (!token) return null;
  return token.charAt(0).toUpperCase() + token.slice(1);
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selfNatal, setSelfNatal] = useState<NatalProfile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMe(), listNatalProfiles(), listMyBookings()])
      .then(([p, natal, userBookings]) => {
        const self = natal.find((n) => n.is_self) ?? null;
        if (!p.full_name || !p.phone || !self) {
          router.replace("/complete-profile");
          return;
        }
        setProfile(p);
        setSelfNatal(self);
        setBookings(userBookings);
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
            {bookings.length > 0 ? (
              <div className="rounded-2xl border border-border bg-card p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-primary">
                      Your bookings
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-foreground">
                      Upcoming sessions
                    </h2>
                  </div>
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <Link href="/services">Book another</Link>
                  </Button>
                </div>

                <ul className="mt-6 divide-y divide-border">
                  {bookings.map((b) => {
                    const displayTz = b.client_timezone || profile.timezone || "Asia/Kolkata";
                    const when = formatInTimeZone(
                      parseISO(b.start_at),
                      displayTz,
                      "EEE, d MMM yyyy · h:mm a zzz",
                    );
                    return (
                      <li
                        key={b.id}
                        className="flex flex-wrap items-start justify-between gap-4 py-4 first:pt-0 last:pb-0"
                      >
                        <div className="space-y-1">
                          <p className="font-display text-lg text-foreground">
                            {b.service_name ?? "Consultation"}
                          </p>
                          <p className="text-sm text-muted-foreground">{when}</p>
                          <p className="text-xs text-muted-foreground">
                            For {b.birth_name} · {b.mode.replaceAll("_", " ")}
                          </p>
                          {b.meeting_link ? (
                            <p className="pt-1 text-xs">
                              <a
                                href={b.meeting_link}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary underline underline-offset-4"
                              >
                                Join meeting
                              </a>
                            </p>
                          ) : null}
                        </div>
                        <span className="rounded-full border border-border px-3 py-1 text-xs capitalize text-muted-foreground">
                          {b.status.replaceAll("_", " ")}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <EmptyPanel
                title="Upcoming sessions"
                body="Confirmed bookings will show here with time, mode, and join details."
                action={
                  <Button asChild size="sm" className="rounded-full">
                    <Link href="/services">Book a session</Link>
                  </Button>
                }
              />
            )}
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
