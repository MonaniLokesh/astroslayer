import { cache } from "react";
import { SEED_CATALOG } from "./seed";
import type { Catalog, Package, PublicSettings, Service, Testimonial } from "./types";

/** Server hits backend directly; keep in sync with `apiBase` server branch in `lib/api.ts`. */
function apiBase(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (configured?.startsWith("http")) return configured;
  return process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000/api/v1";
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    signal: AbortSignal.timeout(4_000),
    next: { revalidate: 120 },
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/** Dedupes layout + page + metadata catalog fetches within a single RSC request. */
export const getCatalog = cache(async (): Promise<Catalog> => {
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
});

export const getPublicSettings = cache(async (): Promise<PublicSettings> => {
  try {
    return await getJson<PublicSettings>("/settings/public");
  } catch {
    return SEED_CATALOG.settings;
  }
});
