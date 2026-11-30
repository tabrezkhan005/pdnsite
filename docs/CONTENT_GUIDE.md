# Content guide for Perin Devi Natyalayam

Plain-language instructions for updating the public website from **Django admin**. You do not need to redeploy the website for normal content changes.

## How long until changes appear?

Public pages refresh from the API about **every 60 seconds** (ISR). After you save and publish in admin, wait up to a minute, then hard-refresh the browser. If something still looks old, wait another minute or ask the developer to purge the cache.

## Before you publish photos of students

- Get **guardian consent** before publishing identifiable photos of children.
- The gallery currently only has an **Published** flag — there is no separate consent checkbox in the system yet. Treat “Published” as your promise that consent (and school policy) allows the photo to be public.
- Prefer group/stage shots over close-ups of young children when possible.
- Never publish private addresses, phone numbers of guardians, or school portal screenshots.

## Recommended image sizes

| Use | Suggested size | Format | Notes |
|-----|----------------|--------|-------|
| Home hero (replace placeholder) | 1920×1080 or larger | JPG/WebP | Wide, warm lighting; faces not required |
| Course / event cover | 1600×900 | JPG/WebP | 16:9 works well |
| Faculty portrait | 1200×1600 | JPG/WebP | 3:4 portrait, clear face |
| Gallery | 1600px on the long edge | JPG/WebP | Keep under ~1.5 MB each |
| Testimonial avatar (optional) | 400×400 | JPG/WebP | Square crop |

Avoid HEIC from phones unless converted. Name files clearly, e.g. `gnt-arangetram-2026-01.jpg`.

---

## Add a branch

1. Open Django admin → **Branches**.
2. Add name, slug (URL piece), address, phone, optional email and Google Maps link.
3. Tick **Active** and set display order.
4. Save. Check `/branches` and `/branches/your-slug` after ~1 minute.

## Add a course

1. Admin → **Courses**.
2. Fill title, slug, short description, full description, duration, monthly fee in **paise** (₹1500 = `150000`), optional image.
3. Tick **Active**.
4. Save. Check `/courses`.

> Age groups and weekly timings are managed in batches/levels inside academics and are **not** shown on the public course page yet.

## Add a faculty member

1. Admin → **Faculty**.
2. Name, role, bio, portrait image, display order, **Active**.
3. Save. Check `/faculty`.

> Faculty are not linked to a branch in the system yet — the website lists everyone school-wide.

## Add an event

1. Admin → **Events**.
2. Title, slug, description, start (and optional end), location, optional image.
3. Tick **Published**.
4. Save. Upcoming vs past is decided by the dates on `/events`.

## Add a gallery photo

1. Admin → **Gallery items**.
2. Title, image, optional description, display order.
3. Tick **Published** only when consent/policy allows.
4. Save. Check `/gallery` and the home gallery strip.

> Category / event filters are not available until those fields are added in the backend.

## Add a testimonial

1. Admin → **Testimonials**.
2. Student name, optional course name, quote text, optional image/video URL, rating, display order.
3. Tick **Published**.
4. Save. Check `/testimonials`.

## Edit About / Achievements pages

1. Admin → **Pages**.
2. Create or edit a page with slug `about` or `achievements`.
3. Put the body text in **Content** (plain text; blank lines make paragraphs).
4. Tick **Published**.
5. If no published page exists, the website shows a safe fallback draft.

## Admissions enquiries

Families submit forms on `/admissions`. You read them in admin under **Admission enquiries**. Demo class requests include preferred time in the message — there is no live calendar yet.

## Need help?

Technical notes: `docs/FRONTEND_DESIGN.md`, `docs/PUBLIC_SITE_A11Y_SEO.md`, `docs/CONTENT_REQUESTS.md`.
