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
  natal_profile_id: string | null;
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

export type NatalProfile = {
  id: string;
  user_id: string;
  is_self: boolean;
  birth_name: string;
  birth_date: string;
  birth_time: string;
  birth_place: string;
  created_at?: string | null;
  updated_at?: string | null;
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

/** Authenticated API helper (browser). Sends httpOnly session cookies. */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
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

  if (res.status === 401) {
    // Soft-refresh once, then retry.
    try {
      const { refreshSession } = await import("@/lib/auth/client");
      const ok = await refreshSession();
      if (ok) {
        const retry = await fetch(`${apiBase()}${path}`, {
          ...init,
          headers,
          credentials: "include",
          cache: "no-store",
        });
        if (!retry.ok) {
          let message = `Request failed (${retry.status})`;
          try {
            const body = await retry.json();
            message = body?.detail || body?.error?.message || message;
          } catch {
            /* ignore */
          }
          throw new Error(typeof message === "string" ? message : JSON.stringify(message));
        }
        if (retry.status === 204) return undefined as T;
        return retry.json() as Promise<T>;
      }
    } catch {
      /* fall through */
    }
  }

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

export async function listNatalProfiles(): Promise<NatalProfile[]> {
  return apiFetch<NatalProfile[]>("/natal-profiles");
}

export async function upsertSelfNatalProfile(body: {
  birth_name: string;
  birth_date: string;
  birth_time: string;
  birth_place: string;
}): Promise<NatalProfile> {
  return apiFetch<NatalProfile>("/natal-profiles/self", {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export async function createNatalProfile(body: {
  birth_name: string;
  birth_date: string;
  birth_time: string;
  birth_place: string;
}): Promise<NatalProfile> {
  return apiFetch<NatalProfile>("/natal-profiles", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function updateNatalProfile(
  id: string,
  body: {
    birth_name?: string;
    birth_date?: string;
    birth_time?: string;
    birth_place?: string;
  },
): Promise<NatalProfile> {
  return apiFetch<NatalProfile>(`/natal-profiles/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export async function deleteNatalProfile(id: string): Promise<void> {
  await apiFetch<void>(`/natal-profiles/${id}`, { method: "DELETE" });
}

export async function createBooking(body: {
  service_id: string;
  start_at: string;
  mode: string;
  client_timezone: string;
  natal_profile_id: string;
  question?: string | null;
  consent_given: boolean;
}): Promise<Booking> {
  return apiFetch<Booking>("/bookings", { method: "POST", body: JSON.stringify(body) });
}

export async function listMyBookings(): Promise<Booking[]> {
  return apiFetch<Booking[]>("/bookings");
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
