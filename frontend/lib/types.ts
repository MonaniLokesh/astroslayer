export type Service = {
  id: string;
  slug: string;
  name: string;
  description: string;
  duration_min: number;
  price_inr: number;
  modes: string[];
  sort_order: number;
};

export type Package = {
  id: string;
  name: string;
  description: string;
  service_slug: string;
  session_count: number;
  validity_days: number;
  price_inr: number;
  sort_order: number;
};

export type Testimonial = {
  id: string;
  name: string;
  location: string;
  text: string;
  rating: number;
  sort_order: number;
};

export type PublicSettings = {
  business_name: string;
  timezone: string;
  whatsapp_number: string;
  email: string;
  tagline: string;
};

export type Catalog = {
  services: Service[];
  packages: Package[];
  testimonials: Testimonial[];
  settings: PublicSettings;
};
