# About Section Copy Sync — Design

**Date:** 2026-11-22  
**Status:** Implemented  
**Approach:** Stats + focus refresh (copy-only; no layout changes)

## Goal

Sync About messaging across the homepage preview, `/about` page, and `/about` StatsBand so credentials and focus read consistently in brand (third-person) voice.

## Voice & content principles

- Brand / third person (“AstroSlayer…”)
- Emphasize: 4+ years experience, 3,000+ kundalis, karmic spirituality, deep insights, practical remedies
- Keep calm, non-fear-selling tone already used on the site
- Languages remain English · Hindi

## Files to change

1. `frontend/components/marketing/about-preview.tsx`
2. `frontend/app/about/page.tsx`
3. `frontend/components/marketing/stats-band.tsx`

## Homepage About preview (`about-preview.tsx`)

**Heading**
- Title: `Deep kundali insight, clear remedies`
- Description: `AstroSlayer is a single-practitioner practice with 4+ years of experience and 3,000+ kundalis read. The focus is karmic spirituality — deep chart insight, then practical remedies you can actually follow.`

**Fact cards**
| Title | Body |
|-------|------|
| Experience | `4+ years · 3,000+ kundalis` |
| Focus | `Karmic spirituality · deep chart insights · practical remedies` |
| Languages | `English · Hindi` |

## `/about` page (`about/page.tsx`)

**Page header**
- Title: `Karmic clarity, grounded remedies`
- Description: `A single-practitioner practice — not a marketplace.` (unchanged)

**Body paragraphs**
1. `AstroSlayer brings 4+ years of consulting and more than 3,000 kundalis studied with care — reading the chart for karmic patterns, spiritual lessons, and the themes that keep returning.`
2. `Every session aims for deep insight first, then clear next steps: practical remedies chosen for your chart, without fear-selling or endless upsells.`

**Fact cards** (synced with homepage; middle card title stays `Specialisations` on `/about`)
| Title | Body |
|-------|------|
| Experience | `4+ years · 3,000+ kundalis` |
| Specialisations | `Karmic spirituality · deep chart insights · practical remedies` |
| Languages | `English · Hindi` |

## StatsBand (`stats-band.tsx`)

Used on `/about`. Update credential stats only:

| Value | Suffix | Label |
|-------|--------|-------|
| 4 | + | Years of practice |
| 3000 | + | Kundalis read |
| 3 | (none) | Ways to meet (unchanged) |
| 2 | (none) | Languages · EN / HI (unchanged) |

## Out of scope

- Layout, motion, or component structure changes
- Shared content module / single source of truth refactor
- Metadata description rewrite (optional later)
- Git commits (project rule: agent does not commit)

## Success criteria

- Homepage About preview and `/about` show matching credentials (4+ years, 3,000+ kundalis) and karmic/remedies focus
- StatsBand on `/about` matches those credentials
- No UI/layout regressions
