import { SEED_CATALOG } from "./seed";
import type { Catalog, Package, PublicSettings, Service, Testimonial } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    next: { revalidate: 120 },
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
