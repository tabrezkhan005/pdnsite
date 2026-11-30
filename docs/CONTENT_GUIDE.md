# Content guide for Perin Devi Natyalayam

Plain-language instructions for updating the public website from **Django admin**. You do not need to redeploy the website for normal content changes.

## How long until changes appear?

Public pages refresh from the API about **every 60 seconds** (ISR). After you save and publish in admin, wait up to a minute, then hard-refresh the browser. If something still looks old, wait another minute or ask the developer to purge the cache / CDN (see `docs/RUNBOOK.md`).

## Consent for photos and names of children (required)

Anything that shows a **child’s image** or a **child’s real name** on the public site must stay **unpublished** until consent is confirmed and recorded.

### What “consent confirmed” means

Staff tick **Consent confirmed** only after a guardian (or rights-holder) has clearly agreed that this specific photo/name may appear on the public website. Record **who** agreed and **how** in **Consent note** (e.g. “Mother Priya — signed form 2026-03-12” or “Father — WhatsApp confirmation 2026-03-12”). The system stores **who** in admin confirmed it and **when**.

### What you must collect before ticking consent

1. Who gave permission (name + relationship).
2. How (signed form, email, WhatsApp — keep a copy offline/in school files).
3. That they understand the photo/name will be on the public website.
4. For testimonials: a **display name** the guardian approved for public use (initials or first name only is fine). Never publish the internal student name field.

The website **cannot** publish when `contains_minors` is true and consent is not confirmed, or when `alt_text` is missing (and for testimonials, when `display_name` is blank). Admin save will reject invalid publishes; the public API also hides unsafe rows even if a database flag were wrong.

Default: **Contains minors = Yes**. Only untick if you are certain no minors appear.

---

## Recommended image sizes

| Use | Suggested size | Format | Notes |
|-----|----------------|--------|-------|
| Home hero | 1920×1080 or larger | JPG/WebP | Wide; faces not required |
| Course / event cover | 1600×900 | JPG/WebP | 16:9 |
| Faculty portrait | 1200×1600 | JPG/WebP | 3:4 |
| Gallery | 1600px on the long edge | JPG/WebP | Under ~1.5 MB; max dimensions enforced in admin |
| Testimonial image (optional) | 400×400 | JPG/WebP | Square |

Uploads strip EXIF/GPS automatically. Avoid HEIC unless converted.

---

## Add a branch

1. Admin → **Branches** — name, slug, address, phone, optional email/map, **Active**.
2. Link faculty via each faculty member’s **Faculty branches** inline (`is_primary` for their main centre).
3. Check `/branches` after ~1 minute.

## Add a course

1. Admin → **Courses** — title, slug, descriptions, duration, **fee overview** (public text, e.g. “From ₹1,500/month”).
2. Optional: age group min/max; levels with short descriptions (inline).
3. Prefer **fee overview** over legacy **monthly fee** (paise). Monthly fee is deprecated and not linked to billing/`FeePlan` — keep them in sync manually if you still use both.
4. Public schedule comes from **active batches** (days/times/branch/level only — no class sizes or teacher phone numbers).

## Add a faculty member

1. Admin → **Faculty** — name, role, bio, portrait, **Active**.
2. Add **Faculty branches** (through table) so they appear on branch pages.
3. Public API shows a short bio excerpt, not necessarily the full bio text on every card.

## Add an event

1. Admin → **Events** — title, slug, description, dates, location.
2. If you add a **cover image**: fill `alt_text`, set minors/consent fields, confirm consent before publishing.
3. Extra event photos: add **Gallery items** with the event linked.

## Publish a gallery item (checklist)

1. Admin → **Gallery categories** (create if needed) → **Gallery items**.
2. Title, image, optional description, category, optional event link, display order, **credit**.
3. Write meaningful **alt text** (required to publish).
4. Confirm **contains minors** (default yes).
5. Collect consent → fill **consent note** → admin action **Confirm media consent** (or set fields carefully).
6. Only then tick **Published** and save.
7. Check `/gallery?category=…` after ~1 minute.

## Add a testimonial

1. Admin → **Testimonials**.
2. Internal **student name** (never public).
3. Guardian-approved **display name** (required to publish).
4. Quote, optional course, image/video, rating.
5. If image: `alt_text` + consent rules as above.
6. Confirm consent → publish. Public site shows `display_name` only.

## Edit About / Achievements pages

1. Admin → **Pages** — slug `about` or `achievements`, content, **Published**.

## Admissions, contact, demo bookings

- `/admissions` (enquiry) and `/contact` require the family to tick consent; you read rows in **Admission enquiries** / **Contact messages** (consent metadata is read-only).
- Public demo requests go to **`/demo`** (also linked from Home, Admissions, and course pages). Rows appear under **Demo bookings**. Confirming a slot emails the guardian; WhatsApp stays draft until Meta approves the template. Marking **Converted** does **not** create a student — finish admission in the normal student flow, then mark converted and note the student id.
- Gallery filters: `/gallery?category=<slug>&event=<event-slug>&page=2`.

## Need help?

`docs/PUBLIC_SITE_BACKEND.md`, `docs/RUNBOOK.md` (withdraw consent), `docs/API.md`.
