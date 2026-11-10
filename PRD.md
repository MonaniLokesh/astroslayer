# PRD: Astrologer Consultation Website

**Version:** 1.0 (MVP) | **Status:** Ready for build | **Companion doc:** `TRD.md`

> **Note for Cursor / AI builder:** Read this file for *what* to build and *why*. Read `TRD.md` for *how* (stack, schema, APIs). If the two conflict, ask before guessing. Build in the phases listed in Section 11.
>
> **Repository layout:** one repo with two top-level folders, `frontend/` (website UI) and `backend/` (Python API). Details are in `TRD.md`.

---

## 1. Overview

A personal-brand website for a single practicing astrologer. Visitors learn about the astrologer, pick a consultation or package, choose a time slot, pay online with Razorpay, and receive a confirmed booking with call details. The astrologer manages availability, packages, and bookings from a simple admin dashboard.

**Not** a marketplace (no multiple astrologers, no pay-per-minute wallet, no live chat) in v1. That is the model of apps like Astrotalk. This product is closer to a professional practice site with booking, like the independent astrologer sites that use scheduling tools plus payments.

## 2. Goals and non-goals

**Goals**
- Let a visitor book and pay for a consultation in under 3 minutes, on mobile.
- Remove back-and-forth on WhatsApp for scheduling.
- Build trust (about page, credentials, testimonials, clear policies).
- Give the astrologer full control of schedule, prices, and packages without a developer.

**Non-goals for v1**
- Multi-astrologer marketplace, commissions, payouts
- In-app chat, in-app video calling, live streaming
- Kundli / birth-chart generation, daily horoscope content
- Mobile apps (the site must be mobile-responsive; PWA later)
- Subscriptions / recurring billing

## 3. Reference research (what similar sites do)

Patterns seen across astrologer sites, booking tools, and astrology app vendors:

| Pattern | Seen in | Our decision |
|---|---|---|
| Different session lengths (15 / 30 / 60 min), each with its own price | WooCommerce astrology booking setups | **Adopt.** Services have duration + price |
| Collect birth details at booking time | Astrology booking plugins and apps | **Adopt.** Required fields at checkout |
| Packages / bundles of sessions, gift certificates | Independent astrologer scheduling pages | **Adopt packages.** Gift certificates: later |
| Standard astrologer site essentials: services, online booking, about/credibility, testimonials, buy reports or packages, contact | Astrology website templates | **Adopt** as the page list |
| Booking page with availability, automated reminders, payment, calendar sync | Scheduling tools built for astrologers (e.g. Zencal) | **Adopt** reminders + calendar file; Google Calendar sync later |
| Orientation or approval-before-booking for certain session types | Some practitioners' booking pages | Optional per-service flag: "requires approval" (Phase 3) |
| Astrologer profile with languages, experience, expertise categories | Marketplaces and app vendors | **Adopt** on About page (single astrologer) |
| Ratings, reviews, consultation history | App vendors | **Adopt** testimonials (admin-curated) and booking history for users |
| Multi-language support | Indian astrology apps | **Phase 3** (English first, Hindi next) |

Sources reviewed: PluginHive (WooCommerce astrology consultations), PerfectionGeeks and Digittrix astrology app feature lists, 10Web astrology templates FAQ, Zencal "for astrologers", EasyWeek astrology software, SmartPuja astrology booking, SPIC Astrology booking page, Empowering Astrology (Acuity). Use them for inspiration only; do not copy their copy, images, or branding.

## 4. Users and roles

| Role | Description | Access |
|---|---|---|
| **Visitor** | Not logged in | Public pages; can start booking, must log in before paying |
| **Client** | Logged-in user | Book, pay, view/cancel/reschedule own bookings, see package balance |
| **Admin** | The astrologer (and one backup person) | Everything in the admin dashboard |

## 5. Key user stories

**Client**
1. As a visitor, I can read about the astrologer and see services and prices without logging in.
2. As a client, I can log in with Google or an email link, no password to remember.
3. As a client, I can pick a service, see available slots **in my own timezone**, and select one.
4. As a client, I enter my birth details and what I want to ask, then pay with UPI / card / netbanking via Razorpay.
5. As a client, I get an instant confirmation page and an email with date, time, and how the call will happen.
6. As a client, I can buy a package (e.g. 3 sessions) and use its credits to book later without paying again.
7. As a client, I can cancel or reschedule within the allowed window and see refund rules clearly.
8. As a client, I get a reminder before my session.

**Admin**
1. I can set weekly availability (e.g. Mon-Sat, 10:00-18:00) and block specific dates or times.
2. I can create/edit/disable services (name, duration, price) and packages.
3. I can see upcoming bookings, each client's birth details and question, and add the meeting link or phone number.
4. I can mark sessions completed / no-show, cancel with refund, and add private notes.
5. I can see payments and a simple revenue summary.
6. I can edit testimonials and the About content without touching code (basic).

## 6. Functional requirements

### 6.1 Public website
- **Home:** hero with CTA "Book a consultation", short intro, services preview, packages preview, testimonials, FAQ, footer.
- **About:** photo, story, experience, specialisations, languages, credentials, approach.
- **Services:** list of consultation types (e.g. Birth Chart Reading, Career, Marriage/Compatibility, Yearly Prediction, Remedies / Follow-up), each with duration, price, description, "Book now".
- **Packages:** bundles with sessions count, validity period, price, saving shown vs buying individually, "Buy package".
- **Booking flow** (see 6.3).
- **Testimonials**, **FAQ**, **Contact** (WhatsApp click-to-chat button, email, optional contact form).
- **Legal pages:** Terms, Privacy Policy, Refund & Cancellation Policy, Disclaimer. These are required for payment gateway activation and for trust.

### 6.2 Authentication
- Google sign-in and email magic link / OTP (no passwords) via Supabase Auth.
- On first login, ask for full name and phone (WhatsApp) number.
- A user must be logged in to pay. Preserve selected service/slot across the login redirect.
- Admin role assigned manually in the database (no public admin signup).

### 6.3 Scheduling and calendar
- Admin defines weekly recurring availability and date-specific exceptions (leave, extra hours).
- Global settings: slot interval (e.g. 30 min), buffer between sessions, minimum notice (e.g. 12 h), max advance booking (e.g. 60 days).
- Client picks a service, sees a calendar with available days highlighted, then time slots, **shown in the client's detected timezone** (with option to change). Astrologer timezone is Asia/Kolkata by default.
- **No double booking, ever.** When a client starts checkout, the slot is held for 10 minutes. If payment is not completed, the hold expires and the slot is released.
- Booking statuses: `pending_payment`, `confirmed`, `cancelled`, `completed`, `no_show`, `expired`.
- "Add to calendar" for the client: downloadable `.ics` file and Google Calendar link.
- Admin sees a calendar view (week/day/list) of bookings. Google Calendar two-way sync is Phase 3.
- **Consultation mode** per booking: Phone call, Google Meet, or WhatsApp video. Admin pastes the link or the client's number is shown in the admin view. (Automatic Meet links: Phase 3.)

### 6.4 Payments (Razorpay)
- Pay for a single session or buy a package at checkout.
- Methods: whatever Razorpay Standard Checkout enables (UPI, cards, netbanking, wallets).
- Currency: INR at launch. International payments / USD for NRI clients: Phase 2, depends on Razorpay account approval.
- A booking is confirmed **only after** the payment is verified on the server (never trust the browser).
- Failed or abandoned payment: booking expires, client can retry.
- Refunds: initiated by admin from the dashboard per the refund policy; status shown to the client.
- Receipt/invoice email after payment. GST handling: confirm with the astrologer's accountant whether GST applies; add a GSTIN/tax field in settings if needed.

### 6.5 Packages
- A package = N sessions of a given service type, valid for X days, one price.
- After purchase, the client sees "2 of 3 sessions remaining, expires on <date>".
- When booking, a client with an active package can choose "Use package credit" and skip payment.
- Cancelling a credit-based booking within the allowed window restores the credit.

### 6.6 Client dashboard
- Upcoming and past bookings, status, join details, cancel/reschedule button where allowed.
- Active packages with remaining credits.
- Payment history with receipts.
- Profile (name, phone, timezone, saved birth details to prefill later).

### 6.7 Admin dashboard (`/admin`)
- Bookings (filter by status/date), booking detail, add meeting link, mark complete/no-show, cancel + refund.
- Availability editor and date exceptions.
- Services and packages CRUD.
- Payments list and monthly revenue total.
- Testimonials CRUD.
- Site settings (buffer, notice period, timezone, WhatsApp number, policy windows).
- CSV export of bookings and payments.

### 6.8 Notifications
- **Email (Phase 1):** booking confirmation, payment receipt, reminder 24 h and 1 h before, cancellation/refund notice, admin alert on new booking.
- **WhatsApp (Phase 2):** same messages through a WhatsApp Business API provider (Twilio or similar).

## 7. Business rules (defaults, all editable by admin)
- Cancellation/reschedule by client allowed up to **12 hours** before start. Later than that: no refund; reschedule at admin's discretion.
- Admin cancellation: full refund or free reschedule.
- No-show: no refund.
- One reschedule per booking (default).
- Package validity default: 90 days.
- Slot hold during checkout: 10 minutes.

## 8. Non-functional requirements
- **Mobile-first:** most Indian traffic is on phones. Booking must be easy with one hand.
- **Performance:** Lighthouse mobile score 85+ on public pages; public pages are statically rendered or cached.
- **Security:** HTTPS only, an authorization check on every API endpoint (users can only access their own data), database row-level security enabled as a second layer, payment signature verification, webhook verification, rate limiting on booking endpoints.
- **Privacy:** birth details and questions are personal data. Collect explicit consent at booking, show a privacy policy, allow users to request deletion (India's DPDP Act expectations). Never expose another user's data.
- **Reliability:** webhook handlers are idempotent; payment and booking state can never get out of sync.
- **Accessibility:** semantic HTML, keyboard navigable, sufficient contrast.
- **SEO:** proper titles/meta, OpenGraph images, sitemap, structured data for LocalBusiness / Service.

## 9. Design direction
- Calm, trustworthy, premium. Deep indigo / midnight blue with warm gold accent, off-white backgrounds; avoid cliche neon-galaxy clutter and avoid stock-photo overload.
- Serif display font for headings (e.g. Cormorant Garamond or Playfair Display), clean sans for body (e.g. Inter).
- Subtle astrological motifs (zodiac line icons, thin chart-wheel graphic) used sparingly.
- Real photo of the astrologer on Home and About. Trust elements near every CTA: years of experience, number of consultations, testimonials, "secure payment by Razorpay".
- Build the UI with Tailwind and shadcn/ui components for consistency.

## 10. Success metrics
- Visitor to booking-started rate; booking-started to paid rate (target: above 50%).
- Payment failure rate and abandoned-hold rate.
- Number of bookings per week; package attach rate.
- Repeat-client rate after 60 days.
- No double bookings and no "paid but not confirmed" incidents (target: zero).

## 11. Phases

**Phase 1: MVP (build this first)**
Public pages, auth, services, availability + slot booking with holds, Razorpay payment + webhook, confirmation emails, client dashboard (bookings), admin dashboard (bookings, availability, services), legal pages.

**Phase 2**
Packages and credits, reminders, refunds from admin, testimonials CRUD, .ics / Google Calendar link, WhatsApp notifications, USD/international payments, payments/revenue view.

**Phase 3**
Google Calendar two-way sync and auto Meet links, Hindi language, approval-required services, gift certificates, coupon codes, digital reports (PDF) as products, blog for SEO.

## 12. Open questions for the astrologer (get answers before launch)
1. Exact list of services, durations, and prices (INR; USD if NRI clients are targeted).
2. Consultation mode: phone, Google Meet, WhatsApp video, or a mix?
3. Working days/hours and timezone; any fixed breaks?
4. Cancellation and refund policy wording.
5. Is GST applicable and is there a GSTIN? Is a business or current account ready for Razorpay KYC?
6. Brand assets: name, logo, photo, colours, domain name.
7. Testimonials and credentials that can be shown publicly (with permission).
8. Languages offered.

> **Payment gateway heads-up:** Razorpay reviews each merchant's website and business category during activation, and astrology-type services can get extra scrutiny. Before launch, have the legal pages live, clear service descriptions, and a clear disclaimer (guidance and advice, no guaranteed outcomes). Confirm the account's approval status with Razorpay support early so launch is not blocked.

## 13. Acceptance criteria for MVP
- [ ] A new visitor can browse all public pages on mobile without errors.
- [ ] A user can sign in with Google and with email link.
- [ ] Available slots reflect admin availability, existing bookings, buffer, and minimum notice, in the client's timezone.
- [ ] Two users cannot book the same slot, even simultaneously.
- [ ] Successful Razorpay payment results in a `confirmed` booking and a confirmation email, even if the user closes the browser before redirect (webhook path).
- [ ] Failed/abandoned payment releases the slot after the hold expires.
- [ ] A client sees only their own bookings and payments.
- [ ] Admin can change availability and see new bookings immediately.
- [ ] Legal pages exist and are linked in the footer and at checkout.
