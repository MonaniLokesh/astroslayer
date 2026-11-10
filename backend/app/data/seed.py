"""In-memory catalog for M0. Replaced by Postgres in later milestones."""

SERVICES = [
    {
        "id": "svc-birth-chart",
        "slug": "birth-chart",
        "name": "Birth Chart Reading",
        "description": "A grounded reading of your natal chart — strengths, patterns, and timing — with clear guidance you can act on.",
        "duration_min": 60,
        "price_inr": 349900,
        "modes": ["phone", "google_meet"],
        "sort_order": 1,
    },
    {
        "id": "svc-career",
        "slug": "career",
        "name": "Career & Purpose",
        "description": "Clarity on work, timing for moves, and how your chart supports the path you are building.",
        "duration_min": 45,
        "price_inr": 279900,
        "modes": ["phone", "google_meet", "whatsapp_video"],
        "sort_order": 2,
    },
    {
        "id": "svc-compatibility",
        "slug": "compatibility",
        "name": "Marriage & Compatibility",
        "description": "Relationship dynamics, compatibility themes, and practical remedies for harmony.",
        "duration_min": 60,
        "price_inr": 399900,
        "modes": ["phone", "google_meet"],
        "sort_order": 3,
    },
]

PACKAGES = [
    {
        "id": "pkg-clarity-3",
        "name": "Clarity Trio",
        "description": "Three birth-chart or follow-up sessions within 90 days — ideal if you want depth without rebooking each time.",
        "service_slug": "birth-chart",
        "session_count": 3,
        "validity_days": 90,
        "price_inr": 899900,
        "sort_order": 1,
    },
    {
        "id": "pkg-career-2",
        "name": "Career Pair",
        "description": "Two career sessions: an initial reading plus a follow-up after you take action.",
        "service_slug": "career",
        "session_count": 2,
        "validity_days": 90,
        "price_inr": 499900,
        "sort_order": 2,
    },
]

TESTIMONIALS = [
    {
        "id": "t1",
        "name": "Ananya R.",
        "location": "Bengaluru",
        "text": "Clear, calm, and practical. I left with timing I could trust and steps I actually took.",
        "rating": 5,
        "sort_order": 1,
    },
    {
        "id": "t2",
        "name": "Rohan M.",
        "location": "Mumbai",
        "text": "No fear-mongering — just thoughtful guidance on career timing. Worth every minute.",
        "rating": 5,
        "sort_order": 2,
    },
    {
        "id": "t3",
        "name": "Priya S.",
        "location": "Delhi",
        "text": "The compatibility session helped us talk through hard topics with kindness. Highly recommend.",
        "rating": 5,
        "sort_order": 3,
    },
]

PUBLIC_SETTINGS = {
    "business_name": "AstroSlayer",
    "timezone": "Asia/Kolkata",
    "whatsapp_number": "+919876543210",
    "email": "bookings@astroslayer.example",
    "tagline": "Quiet clarity for the questions that matter",
}
