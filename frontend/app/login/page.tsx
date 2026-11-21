"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { googleAuthUrl, login, signup } from "@/lib/auth/client";

type Mode = "login" | "signup";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const authError = searchParams.get("error");
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "error" | "ok">("idle");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (authError === "auth") {
      setStatus("error");
      setMessage("Sign-in couldn’t be completed. Try Google again, or use email and password.");
    }
  }, [authError]);

  function signInWithGoogle() {
    setGoogleLoading(true);
    setMessage("");
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    window.location.assign(googleAuthUrl(safeNext));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("busy");
    setMessage("");
    try {
      if (mode === "signup") {
        const res = await signup(email.trim(), password);
        setStatus("ok");
        setMessage(res.message);
        setMode("login");
        return;
      }
      await login(email.trim(), password);
      const dest = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      router.replace(dest);
      router.refresh();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/90 p-8 shadow-[0_0_60px_-20px_rgba(201,160,102,0.35)] backdrop-blur">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Sign in or create account</p>
      <h1 className="mt-3 font-display text-4xl text-foreground">Welcome</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Continue with Google, or use email and password. New accounts need email verification before
        sign-in.
      </p>

      <Button
        type="button"
        className="mt-8 w-full rounded-full"
        size="lg"
        disabled={googleLoading}
        onClick={signInWithGoogle}
      >
        {googleLoading ? "Connecting…" : "Continue with Google"}
      </Button>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or email
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="mb-4 flex gap-2">
        <Button
          type="button"
          variant={mode === "login" ? "secondary" : "ghost"}
          size="sm"
          className="flex-1 rounded-full"
          onClick={() => {
            setMode("login");
            setMessage("");
            setStatus("idle");
          }}
        >
          Sign in
        </Button>
        <Button
          type="button"
          variant={mode === "signup" ? "secondary" : "ghost"}
          size="sm"
          className="flex-1 rounded-full"
          onClick={() => {
            setMode("signup");
            setMessage("");
            setStatus("idle");
          }}
        >
          Sign up
        </Button>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block text-sm text-muted-foreground" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
          placeholder="you@example.com"
        />
        <label className="block text-sm text-muted-foreground" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          minLength={8}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none ring-ring focus:ring-1"
          placeholder="At least 8 characters"
        />
        <Button
          type="submit"
          className="w-full rounded-full"
          size="lg"
          disabled={status === "busy"}
        >
          {status === "busy"
            ? mode === "signup"
              ? "Creating…"
              : "Signing in…"
            : mode === "signup"
              ? "Create account"
              : "Sign in"}
        </Button>
      </form>

      <div className="mt-4 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        <Link href="/forgot-password" className="underline-offset-4 hover:text-foreground hover:underline">
          Forgot password?
        </Link>
        <Link
          href="/verify-email"
          className="underline-offset-4 hover:text-foreground hover:underline"
        >
          Resend verification
        </Link>
      </div>

      {message ? (
        <p
          className={`mt-4 text-sm ${status === "error" ? "text-destructive" : "text-muted-foreground"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href="/" className="underline-offset-4 hover:text-foreground hover:underline">
          Back to home
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 pb-16 pt-28">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 20%, rgba(201,160,102,0.24), transparent 55%)",
        }}
        aria-hidden
      />
      <AmbientSky density={0.00028} className="opacity-90" />
      <div className="relative z-10 w-full">
        <Suspense fallback={<div className="text-muted-foreground">Loading…</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </section>
  );
}
