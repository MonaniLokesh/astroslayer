"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { resendVerification, verifyEmail } from "@/lib/auth/client";

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token") || "";
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "error" | "ok">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!tokenFromUrl) return;
    let cancelled = false;
    setStatus("busy");
    verifyEmail(tokenFromUrl)
      .then((res) => {
        if (cancelled) return;
        setStatus("ok");
        setMessage(res.message);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setStatus("error");
        setMessage(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [tokenFromUrl]);

  async function onResend(e: FormEvent) {
    e.preventDefault();
    setStatus("busy");
    setMessage("");
    try {
      const res = await resendVerification(email.trim());
      setStatus("ok");
      setMessage(res.message);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not resend");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/80 p-8 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Email verification</p>
      <h1 className="mt-3 font-display text-4xl">Verify email</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {tokenFromUrl
          ? "Confirming your email…"
          : "Paste a verification link from your email, or resend a new one."}
      </p>

      {message ? (
        <p
          className={`mt-4 text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}

      {status === "ok" && tokenFromUrl ? (
        <Button asChild className="mt-6 w-full rounded-full">
          <Link href="/login">Continue to sign in</Link>
        </Button>
      ) : null}

      {!tokenFromUrl ? (
        <form onSubmit={onResend} className="mt-6 space-y-3">
          <label className="block text-sm text-muted-foreground" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
            placeholder="you@example.com"
          />
          <Button type="submit" className="w-full rounded-full" disabled={status === "busy"}>
            {status === "busy" ? "Sending…" : "Resend verification email"}
          </Button>
        </form>
      ) : null}

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/login" className="underline-offset-4 hover:text-foreground hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28">
      <Suspense fallback={<div className="text-muted-foreground">Loading…</div>}>
        <VerifyEmailForm />
      </Suspense>
    </section>
  );
}
