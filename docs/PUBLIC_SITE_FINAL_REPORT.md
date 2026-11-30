# Public website — final report (Stages 0–6)

**Branch:** `public-site`  
**Date:** 2026-11-30

## Pages

| Route | Status | Notes |
|-------|--------|-------|
| `/` | Done | Hero + API sections; empty sections omit |
| `/about` | Done | Pages API `about` + fallback |
| `/kuchipudi` | Done | Original copy |
| `/courses`, `/courses/[slug]` | Done | Fee in paise; levels/schedule gap noted |
| `/branches`, `/branches/[slug]` | Done | Map link/embed; timings/faculty-by-branch gap |
| `/faculty`, `/faculty/[id]` | Done | |
| `/events`, `/events/[slug]` | Done | Upcoming/past tabs |
| `/gallery` | Done | Published only; no category/consent fields |
| `/testimonials` | Done | |
| `/achievements` | Done | Pages API + empty state |
| `/admissions` | Done | Enquiry + demo-as-enquiry |
| `/contact` | Done | Form + branch contacts |
| `/privacy`, `/terms`, `/refund` | Draft | Legal review banner |
| `/login`, `/portal/*`, `/verify/*` | Existing | Outside public redesign |

## Lighthouse (mobile, production build)

| Page | Performance | Accessibility | Best Practices | SEO |
|------|-------------|---------------|----------------|-----|
| Home | 92 | 96 | 96 | 100 |
| Courses | 92 | 98 | 96 | 100 |
| Gallery | 92 | 98 | 96 | 100 |

## Accessibility

- Code/checklist: skip link, landmarks, focus rings, Telugu `lang="te"`, form labels, reduced motion, gallery/lightbox keyboard support — see `docs/PUBLIC_SITE_A11Y_SEO.md`.
- Automated: Playwright + axe on `/`, `/courses`, `/gallery`, `/admissions`, `/contact` (fail on serious/critical).
- Manual full keyboard pass on a phone/desktop still recommended before launch.

## Cookies

No analytics cookies; no consent banner. Essential CSRF (forms) and session (portal only).

## Open decisions for you

1. Replace legal drafts after counsel review (`/privacy`, `/terms`, `/refund`).
2. Refund policy choices listed in `docs/CONTENT_REQUESTS.md` and on `/refund`.
3. Collect photos/copy via `docs/CONTENT_REQUESTS.md`; replace home hero SVG.
4. Confirm WhatsApp number + `NEXT_PUBLIC_SITE_URL` in production.
5. Whether to persist `privacy_consent_at` on enquiry/contact models (UI-only today).
6. Language switcher remains a placeholder until i18n.

## Backend gaps found (not worked around)

| Gap | Impact |
|-----|--------|
| Gallery: no consent / category / event FK | Filters & consent UX deferred |
| Faculty ↔ branch | Branch page cannot list local teachers |
| Course age / levels / schedule on public API | Course detail note only |
| Event gallery relation | Single image only |
| Branch class timings field | Noted on branch detail |
| Demo booking model | Enquiry + preferred time in message |
| Enquiry/contact privacy consent timestamp | Client checkbox only |
| Achievements model | Using CMS `pages` slug |

## Tests & CI

- Playwright: `frontend/e2e/*` — public route smoke, mocked enquiry submit, 404, axe.
- CI: `.github/workflows/frontend.yml` runs lint, typecheck, audit, build, Playwright (Chromium) on `main` / `phase-*` / `hardening*` / `public-site`.

## Owner docs

- `docs/CONTENT_GUIDE.md` — how to publish in admin  
- `docs/CONTENT_REQUESTS.md` — what to collect  
- `docs/FRONTEND_DESIGN.md` — design system  
- `docs/PUBLIC_SITE_A11Y_SEO.md` — SEO/a11y/cookies  
