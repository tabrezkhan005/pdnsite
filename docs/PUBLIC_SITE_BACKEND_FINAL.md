# Public-site backend — final handoff (STAGE 5)

**Branch:** `public-site-backend`  
**Date:** 2026-11-30

## What changed (Stages 1–5)

| Stage | Summary |
| --- | --- |
| 1 | Gallery categories; media consent on gallery/events/testimonials; EXIF strip; reversible unpublish CSV |
| 2 | Enquiry/contact DPDP consent + `IP_HASH_KEY`; retention command/beat dry-run |
| 3 | `FacultyBranch`; course `fee_overview` / ages / levels / `schedule_overview` |
| 4 | `DemoBooking` + public POST; notify-only admin/guardian messages |
| 5 | Schema regenerate + CI drift check; docs; seed; permissions matrix; FE typegen report |

## Migrations & existing rows

| Migration | Effect |
| --- | --- |
| `content.0002_gallery_consent_categories` | Adds consent fields; unpublishes non-compliant published rows; CSV `docs/consent_unpublish_stage1.csv` (empty DB → header only) |
| `communications.0006_enquiry_contact_consent` | Nullable consent fields; legacy rows stay `consent_given=NULL` |
| `academics.0008_faculty_branch_course_public` | Additive FacultyBranch / fee / age / level fields |
| `communications.0007_demo_booking` | New `DemoBooking` table |

No payment, provider, or authz-matrix rule changes beyond documenting/testing new public POSTs.

## Tests / checks run (STAGE 5)

- `ruff check .`
- `makemigrations --check`
- `spectacular --file schema.yml --validate` (0 errors; CI now `diff`s committed `schema.yml`)
- Full `pytest`
- `npm run generate:api` → `frontend/lib/api-types.ts` regenerated

## Frontend files that need small follow-up edits (not done in this task)

After regenerating types, these consumers still need code changes:

1. **`frontend/components/public/EnquiryForm.tsx`** — map UI `privacy_consent` → API `consent_given: true` on POST (currently omitted → will 400).
2. **`frontend/components/public/ContactForm.tsx`** — same `consent_given` mapping.
3. **`frontend/components/public/TestimonialCard.tsx`** — use `display_name` instead of `student_name`.
4. **`frontend/components/public/CourseCard.tsx`**, **`app/(public)/courses/[slug]/page.tsx`**, **`app/(public)/admissions/page.tsx`** — prefer `fee_overview`; keep `monthly_fee` as fallback until removed.
5. **`frontend/app/(public)/faculty/[id]/page.tsx`** / **`FacultyCard.tsx`** — use `bio_short` (and optional `branches`); `bio` is no longer on the public Faculty schema.
6. **Optional:** wire demo bookings to `POST /v1/communications/demo-bookings/` (today demo intent is folded into enquiry message text); gallery filters `?category=` / `?event=`; course `levels` / `schedule_overview` / ages on course detail.
7. **`frontend/e2e/enquiry.spec.ts`** — send `consent_given: true`.

Do **not** treat portal teacher roster `student_name` or certificate verify `student_name` as public-site API fields — those are separate.

## Deferred

- Image variants / CDN resize pipeline  
- Automated demo → student enrolment  
- WhatsApp `demo_booking_confirmed` Meta approval  
- Removing `Course.monthly_fee` after FE migrates  
- Rebase onto `main` after public-site merge if still needed  

## Ops notes

- Set production `IP_HASH_KEY` (dedicated, ≥32 chars).  
- Seed (`DEBUG` only) includes confirmed + unconfirmed gallery items and a REQUESTED demo booking.  
- Guardian withdraws consent: `docs/RUNBOOK.md`.  
- Content publish checklist: `docs/CONTENT_GUIDE.md`.
