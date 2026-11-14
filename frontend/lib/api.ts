import { SEED_CATALOG } from "./seed";
import type { Catalog, Package, PublicSettings, Service, Testimonial } from "./types";
import { createClient } from "@/lib/supabase/client";

/** Browser uses same-origin `/api/v1` (Next rewrite) to avoid CORS; server hits backend directly. */
function apiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (typeof window === "undefined") {
    if (configured?.startsWith("http")) return configured;
    return process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000/api/v1";
  }
  if (configured?.startsWith("http")) return configured;
  return configured || "/api/v1";
}

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  timezone: string;
  role: string;
};

export type Booking = {
  id: string;
  service_id: string;
  start_at: string;
  end_at: string;
  status: string;
  mode: string;
  client_timezone: string | null;
  birth_name: string;
  birth_date: string;
  birth_time: string | null;
  birth_place: string;
  question: string | null;
  hold_expires_at: string | null;
  meeting_link: string | null;
  price_inr: number | null;
  service_name: string | null;
};

export type SlotsResponse = {
  service_id: string;
  timezone: string;
  slots: Record<string, string[]>;
};

export type CreateOrderResponse = {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
  booking_id: string;
  hold_expires_at: string | null;
};

async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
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

export async function getSlots(
  serviceId: string,
  from: string,
  to: string,
  tz: string,
): Promise<SlotsResponse> {
  const params = new URLSearchParams({
    service_id: serviceId,
    from,
    to,
    tz,
  });
  const res = await fetch(`${apiBase()}/slots?${params}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Could not load available slots");
  return res.json();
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

  const res = await fetch(`${apiBase()}${path}`, { ...init, headers, cache: "no-store" });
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
  if (res.status === 204) return undefined as T;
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

export async function createBooking(body: {
  service_id: string;
  start_at: string;
  mode: string;
  client_timezone: string;
  birth_name: string;
  birth_date: string;
  birth_time?: string | null;
  birth_place: string;
  question?: string | null;
  consent_given: boolean;
}): Promise<Booking> {
  return apiFetch<Booking>("/bookings", { method: "POST", body: JSON.stringify(body) });
}

export async function getBooking(id: string): Promise<Booking> {
  return apiFetch<Booking>(`/bookings/${id}`);
}

export async function createPaymentOrder(bookingId: string): Promise<CreateOrderResponse> {
  return apiFetch<CreateOrderResponse>("/payments/create-order", {
    method: "POST",
    body: JSON.stringify({ booking_id: bookingId }),
  });
}

export async function verifyPayment(body: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<{ status: string; booking_id: string | null }> {
  return apiFetch("/payments/verify", { method: "POST", body: JSON.stringify(body) });
}
