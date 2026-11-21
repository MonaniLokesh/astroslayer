"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { forgotPassword } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "error" | "ok">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("busy");
    setMessage("");
    try {
      const res = await forgotPassword(email.trim());
      setStatus("ok");
      setMessage(res.message);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not send reset email");
    }
  }

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28">
      <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/80 p-8 backdrop-blur">
        <p className="text-xs uppercase tracking-[0.22em] text-primary">Account recovery</p>
        <h1 className="mt-3 font-display text-4xl">Forgot password</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Enter your email and we’ll send a reset link if an account exists.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-3">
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
            {status === "busy" ? "Sending…" : "Send reset link"}
          </Button>
        </form>

        {message ? (
          <p
            className={`mt-4 text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
            role="status"
          >
            {message}
          </p>
        ) : null}

        <p className="mt-8 text-center text-sm text-muted-foreground">
          <Link href="/login" className="underline-offset-4 hover:text-foreground hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
