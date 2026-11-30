# Public site — SEO, cookies, accessibility (STAGE 5)

## Cookies

The public site does **not** set non-essential or analytics cookies. No cookie consent banner is shown.

Essential cookies that may appear:

- Django **CSRF** cookie when submitting enquiry/contact forms (required for credentialed POSTs).
- Django **session** cookie after portal login (`/login`, `/portal`) — not used for anonymous browsing of marketing pages.

## SEO

- `app/sitemap.ts` — static public routes + courses, branches, faculty, events from the API.
- `app/robots.ts` — allows `/`; disallows `/portal`, `/login`, `/verify`.
- Per-page metadata via `buildMetadata` (canonical, Open Graph, Twitter).
- JSON-LD: `EducationalOrganization` + `DanceSchool` on public layout; `LocalBusiness` on branch detail; `Event` on event detail.

Set `NEXT_PUBLIC_SITE_URL` in production so canonical URLs and the sitemap are absolute and correct.

## Accessibility checklist (manual)

Verified in code / smoke review for STAGE 5:

- [x] `lang="en"` on `<html>`; Telugu strings use `lang="te"`.
- [x] Skip link to `#main-content`.
- [x] Header / footer landmarks; pages use `<main>`.
- [x] Visible `:focus-visible` rings (gold on public theme).
- [x] Mobile menu: Escape, focus trap, return focus.
- [x] Gallery lightbox: dialog, Escape, arrows, focus trap, alt text.
- [x] Forms: labels, error summary links, honeypot `aria-hidden`.
- [x] `prefers-reduced-motion` disables decorative motion utilities.
- [x] Contrast targets documented in `docs/FRONTEND_DESIGN.md` (ink/vermilion on ivory).

Keyboard walkthrough should be repeated on a device before launch (Tab through header → main → footer → WhatsApp FAB).

## Lighthouse (mobile, production `next start`, local)

| Page | Performance | Accessibility | Best Practices | SEO |
|------|---------------|---------------|----------------|-----|
| `/` | 92 | 96 | 96 | 100 |
| `/courses` | 92 | 98 | 96 | 100 |
| `/gallery` | 92 | 98 | 96 | 100 |

Font payload reduced for STAGE 5 (Telugu limited to one weight, `preload: false`, unused Noto Sans Telugu removed) to bring Performance above 90.
