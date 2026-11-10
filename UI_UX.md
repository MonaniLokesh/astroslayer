# UI / UX — AstroSlayer

**Status:** Source of truth for visual language and public interaction  
**Visual system:** Observatory dusk (dark-first, interactive)  
**Component system:** shadcn/ui (new-york) + `motion` for animation  
**Companion docs:** `PRD.md` (product), `TRD.md` (tech)

This file overrides PRD §9 (indigo / gold / Cormorant) for UI decisions. Product goals in the PRD still apply.

---

## 1. Intent

A calm, premium practice site that feels alive — a night sky you can touch. Visitors should feel oriented in under a minute, play with something (Match Finder, zodiac wheel), and leave with a clear next step (Contact / Book).

**Primary conversion path today:** Home → Match Finder → Contact (with service intent).  
**Secondary engagement:** Zodiac explorer → "Read my full chart" → Contact (birth chart).  
**Later:** Match / Services → booking wizard + payment.

---

## 2. References

Patterns adapted (not copied) from:

| Reference | What we took |
|---|---|
| Co–Star | Restraint: serif display type, monochrome sky, astrology without kitsch |
| Linear / Vercel marketing | Glass pill navbar on scroll, grid backdrop masks, glow borders |
| Aceternity UI / Magic UI patterns | Spotlight hover cards, marquee testimonials, number tickers, rotating border beam |
| Stripe | Soft aurora gradient blobs drifting behind the hero |

---

## 3. Brand personality

| Trait | Expression |
|---|---|
| Quiet authority | Deep void backgrounds, restrained copper accent |
| Observational | Canvas starfield, slow-spinning chart wheel, zodiac explorer |
| Practical | Real prices from the catalog, durations, one primary action per section |
| Playful, not loud | Hover spotlights, tap feedback, staggered reveals — never bouncing or flashing |

---

## 4. Color tokens

The site is dark-first. shadcn semantic tokens live in `app/globals.css` as HSL and map onto the dusk palette.

| shadcn token | Value | Use |
|---|---|---|
| `--background` | `215 33% 6%` (≈ `#0a0f16`) | Page |
| `--card` | `215 30% 10%` | Cards, panels |
| `--foreground` | `214 27% 93%` (≈ `#e8ecf1`) | Body text |
| `--muted-foreground` | `214 14% 66%` (≈ `#9aa6b5`) | Secondary text |
| `--primary` | `35 47% 59%` (≈ `#c9a066`) | Copper accent, primary CTA |
| `--border` | `215 22% 17%` | Hairlines |
| `--radius` | `0.75rem` | Rounded corners |

Accent extras: emerald (`emerald-300/400`) is used only for "savings / available" signals. Zodiac elements have their own soft tints (`lib/zodiac.ts` → `ELEMENT_COLOR`).

**Do not use:** neon purple, rainbow gradients, stock galaxy photos, bright yellow gold.

---

## 5. Typography

| Role | Family | Notes |
|---|---|---|
| Display | **Fraunces** (300–600, italic) | Brand, headings, prices; italic + shimmer gradient for one accent phrase per section max |
| Body | **Manrope** | UI, paragraphs, nav |

Hero hierarchy: brand name (largest) → one headline → one support line → CTA group → trust line.

---

## 6. Home page composition

| # | Section | Interaction |
|---|---|---|
| 1 | **Hero** | Canvas starfield with twinkle + shooting stars, mouse parallax; letter-by-letter brand reveal; parallax chart wheel; scroll fades content; shimmer CTA |
| 2 | **Match Finder** (`#match`) | 3-step guided picker with direction-aware slide transitions, spotlight option cards, progress bar, animated-border result |
| 3 | **Stats band** | Number tickers count up when scrolled into view |
| 4 | **Services** | Spotlight cards (cursor-following glow), icon rotate on hover, lift on hover |
| 5 | **Zodiac explorer** | Interactive SVG wheel — hover / tap / arrow keys; auto-cycles until the user engages; details animate in |
| 6 | **How it works** | Connector line draws across, steps stagger in |
| 7 | **Packages** | Featured card with rotating glow border, strikethrough price + savings badge |
| 8 | **Testimonials** | Two opposing marquees, pause on hover |
| 9 | **FAQ** | shadcn Accordion |
| 10 | **CTA band** | Starfield card with glow |

---

## 7. Match Finder

**Flow (≤3 taps)**

1. **Topic** — Myself · Career · Relationship · Timing  
2. **Depth** — Single session · Package (disabled if no matching package)  
3. **Result** — Service/package name, price, badges, rationale → `/contact?service={slug}[&package={id}]`, plus "Start over"

| Topic | Slug |
|---|---|
| Myself | `birth-chart` |
| Career | `career` |
| Relationship | `compatibility` |
| Timing | `birth-chart` |

Rules: client-only, catalog via props, never invent prices, keyboard accessible, Back always available after step 1.

**Contact handoff:** Contact reads `service` / `package` and shows a "Your selection" card plus prefilled WhatsApp / email copy.

---

## 8. Motion

| Rule | Detail |
|---|---|
| Library | `motion` (`motion/react`), wrapped in `MotionConfig reducedMotion="user"` |
| Easing | `[0.22, 1, 0.36, 1]` (soft ease-out) for reveals; springs for nav pill |
| Scroll reveals | `Reveal` / `Stagger` in `components/motion/reveal.tsx`, `once: true` |
| Durations | 0.35s for UI state changes, 0.6–0.9s for reveals, 90–180s for ambient spins |
| Ambient | Starfield, aurora blobs, wheel spin — always `aria-hidden`, `pointer-events: none` |
| Reduced motion | Global CSS clamps animations; starfield draws once; zodiac auto-cycle off; tickers jump to final value |

Never animate layout of reading text; never loop anything faster than ~3s.

---

## 9. Components

| Need | Use |
|---|---|
| Buttons | `components/ui/button` (`rounded-full` for marketing CTAs) |
| Tags / savings | `components/ui/badge` |
| FAQ | `components/ui/accordion` via `marketing/faq-list` |
| Mobile nav | `components/ui/sheet` |
| Progress | `components/ui/progress` |
| Hover cards | `components/motion/spotlight-card` |
| Ticker / marquee / starfield | `components/motion/*` |
| Section titles | `marketing/section-heading` |

---

## 10. Accessibility

- Brand rendered as a real `<h1>` (sr-only) while the animated letters are `aria-hidden`
- Zodiac wheel sectors are focusable `role="button"` with `aria-pressed`; arrow keys move selection; chip row duplicates control for touch
- Match Finder options are real `<button>`s with visible focus rings
- Marquee duplicate track is `aria-hidden`
- Contrast: foreground on background ≥ 12:1; muted-foreground on background ≥ 6:1

---

## 11. Do / Don’t

**Do**
- Keep one interactive "toy" per section
- Pull every number and price from the catalog or About content
- Let ambient motion be slow and dim; let interactive motion be quick and responsive

**Don’t**
- Invent ratings, reply times, or guarantees in UI copy
- Stack multiple glowing elements in the same viewport
- Turn the zodiac explorer into fake predictions — it explains signs and routes to a real reading

---

## 12. Page checklist (public)

| Route | Job |
|---|---|
| `/` | Composition in §6 |
| `/about` | Story, fact cards, stats, CTA |
| `/services` | Spotlight service grid + CTA band |
| `/packages` | Package grid + CTA band |
| `/faq` | Accordion + CTA band |
| `/contact` | Selection card + WhatsApp / email cards |
| Legal | `LegalShell` on starfield `PageHeader` |

---

## 13. Success signals (UX)

- Visitor gets a recommendation in ≤3 taps
- Contact opens with the selected service named in the draft message
- Users interact with at least one toy (Match Finder or zodiac wheel) before leaving Home
- No layout shift from Match Finder step changes; Lighthouse mobile ≥ 85
