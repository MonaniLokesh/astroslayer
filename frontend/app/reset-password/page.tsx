"use client";

import Link from "next/link";
import { FormEvent, Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { resetPassword } from "@/lib/auth/client";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "error" | "ok">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) {
      setStatus("error");
      setMessage("Missing reset token. Open the link from your email.");
      return;
    }
    setStatus("busy");
    setMessage("");
    try {
      const res = await resetPassword(token, password);
      setStatus("ok");
      setMessage(res.message);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not reset password");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/80 p-8 backdrop-blur">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Account recovery</p>
      <h1 className="mt-3 font-display text-4xl">Reset password</h1>
      <p className="mt-3 text-sm text-muted-foreground">Choose a new password for your account.</p>

      {status === "ok" ? (
        <>
          <p className="mt-4 text-sm text-muted-foreground" role="status">
            {message}
          </p>
          <Button asChild className="mt-6 w-full rounded-full">
            <Link href="/login">Sign in</Link>
          </Button>
        </>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <label className="block text-sm text-muted-foreground" htmlFor="password">
            New password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
            placeholder="At least 8 characters"
          />
          <Button type="submit" className="w-full rounded-full" disabled={status === "busy" || !token}>
            {status === "busy" ? "Saving…" : "Update password"}
          </Button>
        </form>
      )}

      {message && status === "error" ? (
        <p className="mt-4 text-sm text-destructive" role="status">
          {message}
        </p>
      ) : null}

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/login" className="underline-offset-4 hover:text-foreground hover:underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-28">
      <Suspense fallback={<div className="text-muted-foreground">Loading…</div>}>
        <ResetPasswordForm />
      </Suspense>
    </section>
  );
}
