import type { Catalog } from "./types";

/** Mirrors backend/app/data/seed.py — used when the API is unreachable. */
export const SEED_CATALOG: Catalog = {
  settings: {
    business_name: "AstroSlayer",
    timezone: "Asia/Kolkata",
    whatsapp_number: "+91 7297921109",
    email: "astroslayer369@gmail.com",
    tagline: "Quiet clarity for the questions that matter",
  },
  services: [
    {
      id: "svc-birth-chart",
      slug: "birth-chart",
      name: "Complete Birth Chart Reading",
      description:
        "A full natal-chart reading covering strengths, life patterns, and timing — with clear, practical guidance you can act on.",
      duration_min: 45,
      price_inr: 1711,
      modes: ["phone", "google_meet"],
      sort_order: 1,
    },
    {
      id: "svc-career",
      slug: "career",
      name: "Career Chart",
      description:
        "Focused chart work on vocation, timing for moves, and how planetary placements support the path you are building.",
      duration_min: 45,
      price_inr: 1500,
      modes: ["phone", "google_meet"],
      sort_order: 2,
    },
    {
      id: "svc-compatibility",
      slug: "compatibility",
      name: "Marriage Compatibility",
      description:
        "Relationship dynamics and compatibility themes drawn from both charts, with grounded remedies for greater harmony.",
      duration_min: 45,
      price_inr: 1500,
      modes: ["phone", "google_meet"],
      sort_order: 3,
    },
    {
      id: "svc-karmic-birth-chart",
      slug: "karmic-birth-chart",
      name: "Karmic Birth Chart Reading",
      description:
        "A deeper look at karmic patterns, repeating lessons, and soul themes in your chart — with guidance for conscious next steps.",
      duration_min: 45,
      price_inr: 2100,
      modes: ["phone", "google_meet"],
      sort_order: 4,
    },
    {
      id: "svc-spiritual-guidance",
      slug: "spiritual-guidance",
      name: "Spiritual Guidance",
      description:
        "Spiritual direction rooted in your birth chart — practices, timing, and clarity for the questions that sit beneath the surface.",
      duration_min: 45,
      price_inr: 1500,
      modes: ["phone", "google_meet"],
      sort_order: 5,
    },
    {
      id: "svc-gemstone-consultation",
      slug: "gemstone-consultation",
      name: "Gemstone Consultation",
      description:
        "Chart-based gemstone recommendations with wear guidance — what may support you, and what to avoid.",
      duration_min: 45,
      price_inr: 1100,
      modes: ["phone", "google_meet"],
      sort_order: 6,
    },
    {
      id: "svc-video-consultation",
      slug: "video-consultation",
      name: "Consultation on Video Call",
      description:
        "An extended live video session for in-depth questions across chart topics — face-to-face clarity without the rush.",
      duration_min: 45,
      price_inr: 2500,
      modes: ["google_meet"],
      sort_order: 7,
    },
    {
      id: "svc-tarot-reading",
      slug: "tarot-reading",
      name: "Tarot Card Reading",
      description:
        "An intuitive tarot session for present dilemmas and near-term choices — clear cards, calm interpretation, practical takeaways.",
      duration_min: 45,
      price_inr: 1500,
      modes: ["phone", "google_meet"],
      sort_order: 8,
    },
    {
      id: "svc-mantra-healing",
      slug: "mantra-healing",
      name: "Mantra Healing",
      description:
        "Personalized mantra guidance aligned with your chart — simple practices to steady the mind and support energetic balance.",
      duration_min: 45,
      price_inr: 1500,
      modes: ["phone", "google_meet"],
      sort_order: 9,
    },
  ],
  testimonials: [
    {
      id: "t1",
      name: "Ananya R.",
      location: "Bengaluru",
      text: "Clear, calm, and practical. I left with timing I could trust and steps I actually took.",
      rating: 5,
      sort_order: 1,
    },
    {
      id: "t2",
      name: "Rohan M.",
      location: "Mumbai",
      text: "No fear-mongering — just thoughtful guidance on career timing. Worth every minute.",
      rating: 5,
      sort_order: 2,
    },
    {
      id: "t3",
      name: "Priya S.",
      location: "Delhi",
      text: "The compatibility session helped us talk through hard topics with kindness. Highly recommend.",
      rating: 5,
      sort_order: 3,
    },
  ],
};
