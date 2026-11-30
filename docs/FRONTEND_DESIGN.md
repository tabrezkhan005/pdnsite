# Perin Devi Natyalayam — Public Site Design System

**Status:** STAGE 0 approved · STAGE 1 shell complete  
**Branch:** `public-site`  
**Date:** 2026-11-30  
**Scope:** Public marketing website only (`/`, About, Kuchipudi, Courses, Branches, Faculty, Events, Gallery, Testimonials, Admissions, Contact, Legal). Portal routes keep their own chrome except shared header/footer links.

---

## 1. Audit of the current home and root layout

### What exists today

| Surface | Current state | Fit to direction |
|---------|---------------|------------------|
| Root layout | Forces `className="… dark"`; fonts Inter + Outfit (Latin only) | **Fail** — generic dark SaaS; no Telugu; Inter is a default stack |
| `globals.css` | Deep charcoal (#040404-ish), gold primary, crimson secondary, glass cards, gold text-gradient | **Fail** — dark-first “premium product” look, not temple/classical warmth |
| Home hero | Client component + Framer Motion; CSS radial/gradient backdrop; no photography; brand as eyebrow | **Fail** — brand is not hero-level; no real visual of dance; motion library on public LCP path |
| Home CTAs | “Explore Courses” (anchor) + “Student Portal” | **Partial** — portal is secondary; missing Enquire / Book a Demo |
| Courses | Fetched via React Query + axios client | **Partial** — correct API client, but client-side fetch hurts SEO/LCP; cards are glass + emoji ornament |
| Stale copy | Earlier “Admissions Open for 2024” was removed in hardening STAGE 5 | **OK** on home; still no real public IA |
| Shared chrome | No site header, footer, skip link, WhatsApp FAB | **Missing** |
| Public routes | Only `/`, `/login`, `/verify/[id]`, portal | **Missing** marketing pages |
| Imagery | No `/public` school photos; no `next/image` on home | **Missing** |

### Direction verdict

The current home is a dark gold-on-black landing with motion and glass cards. It could belong to any luxury SaaS after removing the product name. **We will not evolve this look** — Stage 1+ replaces shell and tokens with a light, warm, classical system. Portal may keep existing dark UI until a later pass; public pages will opt into the light theme via a public layout.

### Engineering notes already addressed in STAGE 0

- Regenerated OpenAPI schema (`backend/schema.yml`) and TypeScript types (`frontend/lib/api-types.ts`) via `npm run generate:api`.
- Public pages will use **server components + ISR** and the **existing axios client** (plus a thin server fetch helper in Stage 1). No raw `fetch` to relative Next URLs.

---

## 2. Brand principles

1. **Warm, not sleek.** Sandalwood ivory ground, temple vermilion and turmeric gold as accents, deep indigo/charcoal for text.
2. **Brand first.** On the home first viewport: school name (hero-level), one headline, one short line, two CTAs, one full-bleed photograph. No stats strips, no card grid in the hero.
3. **Photography over decoration.** Classical motif SVGs (border rules, kolam-inspired corner marks, lotus divider) are secondary. Primary visual is dance/school photography (placeholders until content arrives).
4. **Bilingual-ready.** English default (`lang="en"`); Telugu phrases use `lang="te"` with Noto Telugu fonts.
5. **Mobile parents first.** 360px-first layout, light JS on public routes, `prefers-reduced-motion` respected, images via `next/image` with explicit `sizes`.
6. **No SaaS tropes.** No purple gradients, no glassmorphism glow, no floating badge stickers on hero media, no Inter/Roboto/Arial as display fonts.

---

## 3. Colour palette (CSS tokens)

Light theme is the **default for public pages**. Footer may use a deep warm charcoal band.

| Token | Hex | Role |
|-------|-----|------|
| `--pdn-ivory` | `#F7F1E8` | Page background |
| `--pdn-sandal` | `#EDE3D4` | Alternate section band, cards soft fill |
| `--pdn-paper` | `#FFFBF5` | Elevated surfaces (forms, lightbox) |
| `--pdn-ink` | `#1C1410` | Primary text |
| `--pdn-ink-muted` | `#5A5048` | Secondary text, captions |
| `--pdn-vermilion` | `#9C2A2A` | Primary CTA, links on light, ornaments |
| `--pdn-vermilion-deep` | `#6E1B1B` | Hover / pressed primary |
| `--pdn-gold` | `#B8922A` | Accent rules, icons, focus ring companion |
| `--pdn-gold-soft` | `#D4B45A` | Soft highlight (large decorative only) |
| `--pdn-indigo` | `#2C2A4A` | Secondary text accent, Telugu emphasis |
| `--pdn-footer` | `#1C1410` | Footer background |
| `--pdn-footer-fg` | `#F7F1E8` | Footer text |
| `--pdn-footer-muted` | `#C9BBA8` | Footer secondary |
| `--pdn-success` | `#2F6B4F` | Form success |
| `--pdn-danger` | `#9C2A2A` | Errors (same family as vermilion) |
| `--pdn-border` | `#D9CDBA` | Hairline borders |
| `--pdn-focus` | `#B8922A` | Focus ring (2px) on light; `#D4B45A` on footer |

### WCAG AA contrast (text / UI)

Ratios checked with relative-luminance approximation (target ≥ 4.5:1 body, ≥ 3:1 large text / UI).

| Foreground | Background | Approx. ratio | Use |
|------------|------------|---------------|-----|
| `--pdn-ink` on `--pdn-ivory` | ~14:1 | Body, headings |
| `--pdn-ink-muted` on `--pdn-ivory` | ~6.5:1 | Captions, helper text |
| `--pdn-vermilion` on `--pdn-ivory` | ~6.8:1 | Text links, small labels |
| `#FFFFFF` on `--pdn-vermilion` | ~7.2:1 | Primary button label |
| `--pdn-ink` on `--pdn-gold` | ~6.5:1 | Secondary / gold button label |
| `--pdn-footer-fg` on `--pdn-footer` | ~14:1 | Footer body |
| `--pdn-footer-muted` on `--pdn-footer` | ~8:1 | Footer meta |
| `--pdn-gold-soft` on `--pdn-ivory` | **~2.4:1 — fail for text** | Ornament / large display only, never body text |
| `--pdn-gold` on `--pdn-ivory` | **~3.1:1 — large text only** | Decorative headings ≥24px / bold ≥18.5px; prefer vermilion or ink for UI text |

**Rule:** Gold is an accent metal, not a body-text colour. Vermilion or ink carries readable emphasis.

---

## 4. Typography

### Font stacks (`next/font`)

| Role | Family | Weights | Notes |
|------|--------|---------|-------|
| Display / headings | **Cormorant Garamond** | 500, 600, 700 | Latin serif; elegant, classical |
| Body / UI | **Source Sans 3** | 400, 500, 600 | Readable on phone screens |
| Telugu headings | **Noto Serif Telugu** | 500, 600 | `subsets: ["telugu"]` |
| Telugu body | **Noto Sans Telugu** | 400, 500 | `subsets: ["telugu"]` |

CSS variables: `--font-display`, `--font-sans`, `--font-te-serif`, `--font-te-sans`.  
Fallback: `Georgia, "Noto Serif", serif` / `system-ui, sans-serif`.

### Type scale (mobile → desktop)

| Step | Mobile | Desktop | Class / use |
|------|--------|---------|-------------|
| Display | 2.25rem / 1.15 | 3.5rem / 1.1 | Home H1 |
| H1 | 1.875rem | 2.75rem | Page titles |
| H2 | 1.5rem | 2rem | Section titles |
| H3 | 1.25rem | 1.5rem | Card titles |
| Lead | 1.125rem / 1.6 | 1.25rem / 1.6 | Intro paragraphs |
| Body | 1rem / 1.65 | 1.0625rem / 1.65 | Default |
| Small | 0.875rem / 1.5 | 0.875rem | Meta, captions |
| Overline | 0.75rem / 1.4, tracking 0.12em, uppercase | Section kicker (use sparingly; never louder than brand) |

Telugu sample for Stage 1 visual QA: **పేరిన్ దేవి నాట్యాలయం** · **కూచిపూడి**.

---

## 5. Spacing, layout, motion

| Token | Value |
|-------|-------|
| Space scale | 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 px |
| Content width | `max-w-6xl` (72rem); prose `max-w-3xl` |
| Section Y | `py-16` md:`py-24` |
| Gutter | `px-4` sm:`px-6` lg:`px-8` |
| Radius | 2px hairline classical (cards 4px); **no** pill `rounded-full` CTAs |
| Borders | 1px `--pdn-border`; section dividers via SVG motif, not thick rules |

**Motion (CSS only on public site):** fade/slide ≤ 300ms, `ease-out`. Disable transforms/opacity animations under `@media (prefers-reduced-motion: reduce)`. **Do not import Framer Motion on public routes** (keep it optional for portal if already used).

---

## 6. Components

### Buttons

| Variant | Look | Use |
|---------|------|-----|
| Primary | Vermilion fill, white text, 2px gold underline on hover | Enquire, Submit, Book Demo |
| Secondary | Transparent, vermilion border + text | Explore Courses |
| Ghost | Ink text, no border | Header nav overflow |
| Inverse | Ivory fill on footer/dark bands | Footer CTAs |

Min tap target 44×44px. Focus: 2px gold ring + 2px ivory offset.

### Cards (interaction containers only)

Public list cards (`CourseCard`, `EventCard`, `FacultyCard`, `BranchCard`, `TestimonialCard`) are **linkable surfaces** with soft sandal fill, 1px border, no drop-shadow stack. Hover: border → gold, no lift glow. **Hero never uses cards.**

### SectionHeading

Overline (optional) + H2 + short supporting sentence + centred or left lotus/SVG divider. One job per section.

### PageHero

Full-bleed image plane (or warm gradient placeholder) + brand/title + one lead + breadcrumb above on interior pages. No floating badges on the image.

### Gallery + lightbox

Grid responsive 2 / 3 / 4 cols; `next/image` lazy except first row. Lightbox: dialog role, Escape closes, focus trap, arrow keys, required `alt` (fallback to title). Only items the API returns (published filter server-side).

### Forms

Label above field; inline error; error summary at top linked to fields; honeypot visually + AT-hidden; required privacy consent checkbox; loading disables submit; success confirmation region (`role="status"`).

### EmptyState / ErrorState / Skeletons

Warm empty illustration (simple SVG motif) + one sentence + optional CTA. Errors: friendly copy, never stack traces. Skeletons: sandal pulse blocks matching card geometry.

### Breadcrumbs

`nav` + `aria-label="Breadcrumb"`; Home › Section › Current; current page `aria-current="page"`.

---

## 7. Shell

### Header

- Skip link → `#main-content`
- Logo wordmark: **Perin Devi Natyalayam** (display font) + optional Telugu line
- Nav: About · Kuchipudi · Courses · Branches · Faculty · Events · Gallery · Contact
- Language switcher **placeholder** (EN | తె) — non-functional until i18n exists; announced as “coming soon” via `aria-disabled` or visually muted
- Primary: **Enquire** → `/admissions#enquiry`
- Secondary text link: Portal → `/login`
- Mobile: hamburger → focus-trapped panel, Escape closes, return focus to button

### Footer (deep charcoal)

Branches (name + phone), quick links, legal (Privacy, Terms, Refund), social placeholders, WhatsApp click-to-chat, school address, © year.

### Floating WhatsApp

Fixed bottom-right (respects safe-area); `NEXT_PUBLIC_WHATSAPP_NUMBER`; pre-filled message e.g. “Namaste, I would like to know about Kuchipudi classes at Perin Devi Natyalayam.” Hidden when that env is empty. `aria-label` required.

---

## 8. Page templates

| Template | Structure |
|----------|-----------|
| **Home** | Hero → Upcoming events → Featured courses → Why learn here → Faculty strip → Branches strip → Testimonials → Gallery strip → Final enquiry CTA |
| **Interior CMS** (About, Kuchipudi, Achievements) | PageHero + prose from `content/pages/{slug}` + fallback seed copy if 404/empty |
| **Collection** (Courses, Branches, Faculty, Events, Gallery, Testimonials) | PageHero + filters/tabs if needed + responsive grid + EmptyState |
| **Detail** | PageHero + meta row + body + related strip + Enquire CTA |
| **Form** (Admissions, Contact) | PageHero + steps/info column + form column |
| **Legal** | PageHero + “FOR LEGAL REVIEW BEFORE LAUNCH” banner + prose |

**ISR:** `revalidate = 60` (or 300) on public data pages so Django admin edits appear without redeploy.

---

## 9. Public sitemap (target IA)

```
/                     Home
/about                Story, guru, philosophy
/kuchipudi            Art form + school approach (original copy)
/courses              List
/courses/[slug]       Detail
/branches             List
/branches/[slug]      Detail
/faculty              List
/faculty/[id]         Detail
/events               Upcoming | Past
/events/[slug]        Detail
/gallery              Filterable grid
/testimonials         List
/achievements         Press / achievements (pages API)
/admissions           Steps + enquiry form
/contact              Contact form + branches
/privacy /terms /refund
```

Portal, login, verify remain outside this design pass (header may still link to Portal).

---

## 10. API map for the public site

| Need | Endpoint | Notes |
|------|----------|-------|
| Courses | `GET /api/v1/academics/courses/`, `…/{slug}/` | Fee in **paise**; format as ₹ on FE |
| Branches | `GET /api/v1/academics/branches/`, `…/{slug}/` | `map_url` optional |
| Faculty | `GET /api/v1/academics/faculty/`, `…/{id}/` | UUID id, no slug |
| Events | `GET /api/v1/content/events/`, `…/{slug}/` | Published only |
| Gallery | `GET /api/v1/content/gallery/` | Published only |
| Pages | `GET /api/v1/content/pages/{slug}/` | About, etc. |
| Testimonials | `GET /api/v1/content/testimonials/` | Published only |
| Enquiry | `POST /api/v1/communications/enquiries/` | Honeypot field `website` |
| Contact | `POST /api/v1/communications/contact/` | Honeypot field `website` |

Types: `frontend/lib/api-types.ts` (generated). Client: `frontend/lib/api.ts` (axios, credentials, CSRF).

---

## 11. Backend gaps (do not invent fields)

Stop and request these if Stage 2–4 cannot proceed honestly:

1. **Gallery consent** — model has `is_published` only; **no guardian consent flag**, no category, no `event` FK. Filtering “by category or event” and “respects consent flags” cannot be done without backend fields. Proposed: `guardian_consent` (bool), `category` (slug/choices), optional `event` FK; API must only return `is_published=True` (already) **and** consent true if consent is required.
2. **Faculty ↔ branch** — Faculty has no branch relation; “faculty at that branch” cannot be sourced from the API.
3. **Course age group / levels / schedule** — Public courses expose `fee_overview` (prefer over deprecated `monthly_fee`), `levels`, `schedule_overview`, and age range. Never show enrollee counts. Empty batches → friendly empty copy. Faculty list uses `bio_short`; detail retrieve includes full `bio` (D11). Testimonials use `display_name` only (fallback label “A parent”).
4. **Event gallery** — Event has a single `image`; no related gallery items.
5. **Achievements / press** — no dedicated model; use `content/pages` slugs (e.g. `achievements`) unless you want a model.
6. **Demo class booking** — no booking model; Stage 4 will use enquiry with `course_interest` + preferred time in `message`. A real booking system would need: preferred datetime, branch, course/batch, guardian contact, capacity, confirmation message.
7. **Privacy consent on enquiry/contact** — forms will collect a client-side required checkbox; API does **not** persist a consent timestamp. Confirm whether you want `privacy_consent_at` on those models before launch.
8. **Timings on Branch** — address/phone/email/map only; class timings would need a field or derived public batch summary.

STAGE 0 does not block on these; Stages 2–4 will call them out again when building the affected UI.

---

## 12. Implementation order (approved design → build)

| Stage | Deliverable |
|-------|-------------|
| **0** | This document + regenerated API types (**current**) |
| **1** | Public layout shell, tokens, shared components (home content deferred) |
| **2** | Content pages + metadata + empty/error states |
| **3** | Home rebuild |
| **4** | Admissions / contact / enquiry forms |
| **5** | Legal, SEO, Lighthouse, a11y |
| **6** | Playwright smoke + content handoff docs |

---

## 13. Decisions for you (approve before Stage 1)

Please confirm or amend:

1. **Palette & type** as specified (ivory / vermilion / gold / Cormorant + Source Sans 3 + Noto Telugu).
2. **Public light theme** with dark footer; portal may stay on current dark UI for now.
3. **No Framer Motion on public pages**; CSS-only motion.
4. **ISR revalidate = 60s** as the default for public lists/details.
5. **WhatsApp** number via `NEXT_PUBLIC_WHATSAPP_NUMBER` only (empty = hide FAB and footer chat link).
6. **Language switcher** is a non-functional placeholder until a later i18n stage.
7. Proceed with **pages API fallbacks** for About/Achievements; treat gallery consent / faculty-by-branch / course levels as backend follow-ups listed above.

Reply with approval or requested changes, then say **continue** for STAGE 1.
