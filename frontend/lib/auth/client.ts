/** Browser auth helpers against FastAPI /api/v1/auth (via Next rewrite). */

function apiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (configured?.startsWith("http")) return configured;
  return configured || "/api/v1";
}

export type AuthUser = {
  id: string;
  email: string;
  email_verified: boolean;
};

async function parseError(res: Response): Promise<string> {
  try {
    const body = await res.json();
    const detail = body?.detail ?? body?.message;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail.map((d) => d?.msg || JSON.stringify(d)).join(", ");
    }
    return JSON.stringify(detail ?? `Request failed (${res.status})`);
  } catch {
    return `Request failed (${res.status})`;
  }
}

export async function authFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(await parseError(res));
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export async function signup(email: string, password: string): Promise<{ message: string }> {
  return authFetch("/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function login(email: string, password: string): Promise<AuthUser> {
  return authFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(): Promise<void> {
  await authFetch("/auth/logout", { method: "POST" });
}

export async function refreshSession(): Promise<boolean> {
  try {
    await authFetch("/auth/refresh", { method: "POST" });
    return true;
  } catch {
    return false;
  }
}

export async function verifyEmail(token: string): Promise<{ message: string }> {
  return authFetch("/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  return authFetch("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resendVerification(email: string): Promise<{ message: string }> {
  return authFetch("/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(token: string, password: string): Promise<{ message: string }> {
  return authFetch("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password }),
  });
}

/** Google OAuth starts on the API (cookie + redirect). */
export function googleAuthUrl(next: string): string {
  const params = new URLSearchParams({ next });
  return `${apiBase()}/auth/google?${params}`;
}

/** True if /me succeeds (session cookie valid or refreshable). */
export async function isSignedIn(): Promise<boolean> {
  try {
    const res = await fetch(`${apiBase()}/me`, {
      credentials: "include",
      cache: "no-store",
    });
    if (res.ok) return true;
    if (res.status === 401) {
      const refreshed = await refreshSession();
      if (!refreshed) return false;
      const retry = await fetch(`${apiBase()}/me`, {
        credentials: "include",
        cache: "no-store",
      });
      return retry.ok;
    }
    return false;
  } catch {
    return false;
  }
}
