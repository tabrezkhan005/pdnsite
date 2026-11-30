# Frontend sync plan (STAGE 2 — awaiting approval)

**Branch:** `demo-ready`  
**API types:** regenerated via `npm run generate:api` from current `backend/schema.yml` (no schema drift vs HEAD).  
**Backend under test:** Docker Compose (`config.settings.local`, fakes on), seeded.  
**No application UI code changed in this stage** (plan only).

---

## Type-check (after `generate:api`)

`npx tsc --noEmit` — **FAIL** (4 errors):

| File | Issue |
| --- | --- |
| `app/(public)/faculty/[id]/page.tsx` | Uses `member.bio` — **not in public Faculty schema** (only `bio_short`) |
| `components/public/TestimonialCard.tsx` | Uses `testimonial.student_name` — **removed** from public Testimonial (use `display_name`) |

These block `next build` and production Playwright (`npm run start`).

---

## Playwright vs running Docker backend

- Stack: Postgres + Redis + Django on `:8000`; Next **dev** on `:3000` with `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api` (production build unavailable until types fixed).
- Result: **19 passed, 3 failed**.

| Failure | Cause |
| --- | --- |
| `e2e/enquiry.spec.ts` | Form no longer reaches success against live/mocked path as written; live API **requires `consent_given: true`** which the form never sends (see Forms). Spec still mocks POST and does not assert a DB row. |
| `public-smoke` `/terms`, `/refund` | Console errors from Next **HMR WebSocket** under `next dev` — not product bugs. Re-run on production build after STAGE 3. |

SSR pages did hit the real API (seeded courses/faculty/gallery available).

---

## Files that no longer match the API

### Must fix (type or runtime break / wrong public data)

| File | Drift |
| --- | --- |
| `components/public/TestimonialCard.tsx` | `student_name` → `display_name`; empty → “A parent” or hide per design |
| `app/(public)/faculty/[id]/page.tsx` | `bio` missing on API — **backend gap (D11)**; FE must not invent full bio |
| `components/public/CourseCard.tsx` | Still formats `monthly_fee` |
| `app/(public)/courses/[slug]/page.tsx` | Fee from `monthly_fee`; copy says levels/schedule “not yet exposed” though API has `levels`, `schedule_overview`, `fee_overview`, age range |
| `app/(public)/admissions/page.tsx` | Course list uses `monthly_fee` |
| `components/public/EnquiryForm.tsx` | Posts without `consent_given`; local field is `privacy_consent` only; demo intent stuffed into enquiry `message` instead of `POST .../demo-bookings/` |
| `components/public/ContactForm.tsx` | Same — no `consent_given` in POST body |
| `app/(public)/gallery/page.tsx` | Copy claims category/event filters missing — API has `?category=` / `?event=` + categories endpoint |
| `components/public/GalleryGrid.tsx` | Alt fallback uses `description`/`title`; STAGE 3 requires lightbox image **only if API `alt_text` exists** |
| `app/(public)/branches/[slug]/page.tsx` | Says faculty not linked to branch — API now returns `branch.faculty` |
| `components/public/FacultyCard.tsx` | Does not show `bio_short` or `branches` |
| `e2e/enquiry.spec.ts` | Mock-only; must send consent; add real-backend flow in STAGE 3 |

### OK / intentional (not public-content drift)

| File | Notes |
| --- | --- |
| `app/portal/teacher/page.tsx` | Authenticated attendance UI `student_name` — not public serializer |
| `app/verify/[id]/page.tsx` | Optional `student_name` when `CERTIFICATE_PUBLIC_SHOW_STUDENT_NAME` — matches API |
| `EnquiryForm` field `student_name` | **Write** field on enquiry/demo — correct; do not confuse with testimonial public field |
| `lib/jsonld.ts` / `sitemap.ts` | No `student_name` / `monthly_fee`; event JSON-LD fine; may later use `alt_text` for images |
| `lib/api-types.ts` | Regenerated; source of truth |

### Missing surfaces (STAGE 3 new work)

| Capability | Status |
| --- | --- |
| Demo booking page + form → `/api/v1/communications/demo-bookings/` | **Missing** (admissions “demo” is enquiry with message prefix) |
| Consent constants file (`consent_text_version` / privacy version + label) | **Missing** |
| Gallery category tabs / event filter / pagination | **Missing** |
| Course levels, duration, age range, schedule_overview UI | **Missing** (duration partially shown) |
| Home / Admissions / course links to demo booking | Partial (demo = enquiry mode) |
| E2E: contact, demo booking, display_name, gallery filters, schedule; real-backend assert | **Missing / outdated** |
| Demo banner `NEXT_PUBLIC_DEMO_MODE` | STAGE 4 |

---

## Grep: `student_name`, `monthly_fee`, changed fields

### `student_name`

| Location | Action in STAGE 3 |
| --- | --- |
| `TestimonialCard.tsx` | **Remove** — use `display_name` |
| `EnquiryForm.tsx` (+ e2e) | Keep as **form write** field |
| `portal/teacher/page.tsx` | Keep (portal) |
| `verify/[id]/page.tsx` | Keep optional |
| `api-types.ts` | Schema only |

### `monthly_fee`

| Location | Action |
| --- | --- |
| `CourseCard.tsx` | Stop displaying; use `fee_overview` text (never compute from paise) |
| `courses/[slug]/page.tsx` | Same |
| `admissions/page.tsx` | Same |

### Other changed / unused API fields

| Field | Used today? | STAGE 3 |
| --- | --- | --- |
| `display_name` | No (broken card) | Required on testimonials |
| `fee_overview` | No | Required on courses |
| `schedule_overview` / `levels` / age range | No | Show; handle empty batches |
| `bio_short` | No on cards | Faculty cards |
| `bio` (full) | Detail page expects it | **Blocked on D11 backend** |
| `branches` on faculty / `faculty` on branch | No | Wire both directions |
| `alt_text` / `credit` / gallery `category` / `event` | Partial/none | Filters + lightbox gate |
| `consent_given` (+ versions) | Not sent | Required on all public forms |

---

## Forms the backend now rejects

Live probes against Docker API:

| Request | Result |
| --- | --- |
| `POST /enquiries/` without `consent_given` or `consent_given: false` | **400** `{"consent_given":"Consent is required…"}` |
| `POST /contact/` same | **400** same |
| `POST /demo-bookings/` with `consent_given: false` | **400** consent required |
| `POST /demo-bookings/` omitting `consent_given` | **400** field required |
| `POST /demo-bookings/` with date outside window | **400** preferred_date validation |
| Enquiry/contact GET | **405** (create-only) |

**Current FE:** checkbox is local `privacy_consent` only — **never maps to `consent_given`**. Any real submit fails with 400 (friendly message not wired to that key yet). Honeypot `website` is sent (good). No `consent_text_version` / `privacy_policy_version` needed in body (server sets them) — FE still must show matching label text from a shared constants file for audit alignment (STAGE 3).

Demo “intent” on EnquiryForm does **not** call demo-bookings; backend will not create a `DemoBooking` from enquiry alone.

---

## Backend prerequisite (do not fake)

**D11 — Faculty detail `bio`:** Public Faculty serializer exposes only `bio_short`. STAGE 3 requires full bio on detail pages. Options for approval:

1. **Preferred:** Add retrieve-only `bio` on `GET /faculty/{id}/` (list stays without full bio).  
2. Include `bio` on list+detail (heavier payloads).  
3. Defer full bio and show only `bio_short` on detail until later (weaker demo).

No FE invention of biography text.

---

## Proposed STAGE 3 work order (after approval)

1. Resolve D11 (tiny backend PR on this branch if you choose option 1) + regenerate types.  
2. Consent constants + wire `consent_given` on Enquiry/Contact; new DemoBooking form/page.  
3. Testimonials / courses / faculty / branches / gallery field + filter sync; remove dead copy.  
4. Sitemap/JSON-LD touch-ups; e2e (incl. one real-backend assert); axe / Lighthouse / 360px.  
5. Update `CONTENT_GUIDE.md`, `FRONTEND_DESIGN.md`, `DEPLOYMENT.md` env list.

---

## Gate snapshot (STAGE 2)

| Gate | Result |
| --- | --- |
| `generate:api` | PASS |
| Backend ruff / makemigrations / pytest | Running at plan time — expect PASS (unchanged backend) |
| FE lint | Expected PASS |
| FE tsc | **FAIL** (bio, student_name) |
| FE build | **FAIL** (blocked by tsc) |
| Playwright vs Docker API | **19 pass / 3 fail** (consent + HMR) |

---

## Decisions needed before STAGE 3 code

| # | Topic | Safest default |
| --- | --- | --- |
| **D11** | Faculty full `bio` | Option 1 — retrieve-only `bio` |
| **D12** | Empty `display_name` | Show **“A parent”** (never other name fields) |
| **D13** | Keep deprecated `monthly_fee` in types until removed server-side | Ignore in UI; display `fee_overview` only |

Approve (or override), then say **continue** for STAGE 3.
