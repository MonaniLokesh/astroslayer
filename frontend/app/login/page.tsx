"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AmbientSky } from "@/components/motion/ambient-sky";
import { googleAuthUrl } from "@/lib/auth/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/dashboard";
  const authError = searchParams.get("error");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (authError === "auth" || (authError && authError.length > 0)) {
      setMessage("Sign-in couldn’t be completed. Try Google again.");
    }
  }, [authError]);

  function signInWithGoogle() {
    setGoogleLoading(true);
    setMessage("");
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    window.location.assign(googleAuthUrl(safeNext));
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card/90 p-8 shadow-[0_0_60px_-20px_rgba(201,160,102,0.35)] backdrop-blur">
      <p className="text-xs uppercase tracking-[0.22em] text-primary">Sign in or create account</p>
      <h1 className="mt-3 font-display text-4xl text-foreground">Welcome</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Continue with Google to sign in or create your AstroSlayer account.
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

      {message ? (
        <p className="mt-4 text-sm text-destructive" role="status">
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
