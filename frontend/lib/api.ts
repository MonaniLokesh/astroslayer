import { SEED_CATALOG } from "./seed";
import type { Catalog, Package, PublicSettings, Service, Testimonial } from "./types";
import { createClient } from "@/lib/supabase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  timezone: string;
  role: string;
};

async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    next: init?.cache ? undefined : { revalidate: 120 },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export async function getCatalog(): Promise<Catalog> {
  try {
    const [servicesRes, packagesRes, testimonialsRes, settings] = await Promise.all([
      getJson<{ services: Service[] }>("/services"),
      getJson<{ packages: Package[] }>("/packages"),
      getJson<{ testimonials: Testimonial[] }>("/testimonials"),
      getJson<PublicSettings>("/settings/public"),
    ]);

    return {
      services: servicesRes.services,
      packages: packagesRes.packages,
      testimonials: testimonialsRes.testimonials,
      settings,
    };
  } catch {
    return SEED_CATALOG;
  }
}

/** Authenticated API helper (browser). Attaches Supabase access token. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
  }

  const res = await fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body?.detail || body?.error?.message || message;
    } catch {
      /* ignore */
    }
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }
  return res.json() as Promise<T>;
}

export async function getMe(): Promise<Profile> {
  return apiFetch<Profile>("/me");
}

export async function updateMe(body: {
  full_name?: string;
  phone?: string;
  timezone?: string;
}): Promise<Profile> {
  return apiFetch<Profile>("/me", { method: "PATCH", body: JSON.stringify(body) });
}
