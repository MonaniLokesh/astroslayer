"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBooking, type Booking } from "@/lib/api";

function SuccessInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("Missing booking id");
      return;
    }
    let cancelled = false;
    let tries = 0;

    async function poll() {
      try {
        const b = await getBooking(id!);
        if (cancelled) return;
        setBooking(b);
        if (b.status !== "confirmed" && tries < 20) {
          tries += 1;
          setTimeout(poll, 1500);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load booking");
      }
    }

    poll();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const confirmed = booking?.status === "confirmed";

  return (
    <section className="mx-auto flex min-h-[100svh] max-w-lg flex-col justify-center px-5 py-28 text-center">
      {error ? <p className="text-destructive">{error}</p> : null}
      {!error && !confirmed ? (
        <p className="flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="size-5 animate-spin" /> Confirming your payment…
        </p>
      ) : null}
      {confirmed ? (
        <>
          <CheckCircle2 className="mx-auto size-12 text-emerald-400" />
          <h1 className="mt-6 font-display text-4xl">You&apos;re booked</h1>
          <p className="mt-3 text-muted-foreground">
            {booking?.service_name ?? "Your session"} is confirmed. Details will also appear in your
            dashboard.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild className="rounded-full">
              <Link href="/dashboard">Go to dashboard</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/">Home</Link>
            </Button>
          </div>
        </>
      ) : null}
    </section>
  );
}

export default function BookSuccessPage() {
  return (
    <Suspense fallback={<div className="p-28 text-center text-muted-foreground">Loading…</div>}>
      <SuccessInner />
    </Suspense>
  );
}
