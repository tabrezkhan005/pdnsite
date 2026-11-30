# Public-site backend plan

**Branch:** `public-site-backend` (cut from `public-site` tip `fac5c07`; `main` does not yet contain the public-site merge — rebase onto `main` after that merge if needed)  
**Scope:** Close backend gaps listed in `docs/PUBLIC_SITE_FINAL_REPORT.md`. No payment/messaging-provider/authz changes except where listed. No frontend edits (STAGE 5 only regenerates OpenAPI types and reports FE touchpoints).

**Existing helpers we will reuse (not reinvent):**

- `apps.accounts.services.log_audit_event` / `AuditLog`
- `apps.communications.services.notify` (sole outbound path)
- `AdmissionEnquiry` / `ContactMessage` honeypot + `EnquiryRateThrottle` / `ContactRateThrottle`
- Academics `Level`, `Batch`, `Faculty`, `Branch`, `Course` models
- Accounts `ConsentRecord` (PHOTO / WHATSAPP / DATA_PROCESSING) — used for enrolled guardians; **anonymous enquiry consent stays on the enquiry/contact rows** because there is no `GuardianProfile` yet

---

## Locked decisions (D1–D10)

| # | Decision |
|---|----------|
| **D1** | **ACCEPTED.** Unpublish anything failing the new rule. Do **not** delete. Report counts per model. Write affected row IDs + titles (no personal data) to `docs/consent_unpublish_stage1.csv` for school re-confirmation. Migration must be **reversible** (CSV stores `previous_is_published`). |
| **D2** | **ACCEPTED.** `contains_minors` defaults to **True**. |
| **D3** | **ACCEPTED.** Consent fields on **`Event`** for the cover image; no EventMedia. Extra event photos use `GalleryItem.event` FK. |
| **D4** | **ACCEPTED WITH GUARD.** Migration must **not** backfill `display_name` from `student_name` (leave blank). Every existing testimonial is unpublished until guardian-approved `display_name` + consent are recorded. Public API omits `student_name`; test asserts exact public field list. |
| **D5** | **AMENDED.** HMAC-SHA256 of IP with dedicated required secret **`IP_HASH_KEY`** (settings; required in production; **never** reuse `SECRET_KEY`; document rotation). Retention default **365 days** for **unconverted** enquiries and contact messages (configurable). Admitted students’ data is governed by student/guardian records, **not** enquiry retention. (STAGE 2) |
| **D6** | **AMENDED.** `DemoBooking` lives in **`apps.communications`** next to `AdmissionEnquiry`; public endpoint **`POST /api/v1/communications/demo-bookings/`**. Avoids content→communications dependency for notifications. (STAGE 4) |
| **D7** | **ACCEPTED.** Add `fee_overview` text; keep `monthly_fee` temporarily and mark deprecated in schema (`extend_schema` / `help_text`). Neither linked to billing. Docs note removal after FE migrates. (STAGE 3) |
| **D8** | **ACCEPTED + EXIF.** No image-variant library; public API returns original URL only (FE/`next/image`). **Additionally:** strip EXIF (esp. GPS) from uploads for gallery, events, faculty, testimonials via **Pillow** (already required by `ImageField` — pin explicitly). Enforce max upload bytes and max pixel dimensions. Tests: GPS EXIF stripped on store. |
| **D9** | **ACCEPTED.** Omit enrollee counts from `schedule_overview`. |
| **D10** | **ACCEPTED.** Demo-confirm template stays **DRAFT**; WhatsApp blocked until Meta approval. Guardian **must** still get confirmation **email** via `notify()`; test proves email sent and WhatsApp suppressed with reason `"template not approved"`. (STAGE 4) |

---

## STAGE 1 — Gallery consent & categories (privacy-critical) — DONE

### STAGE 1 handoff (2026-11-30)

**Migration:** `content.0002_gallery_consent_categories` (reversible RunPython + CSV).

**Unpublish counts on current Docker Postgres (`pdn`):** GalleryItem **0**, Event **0**, Testimonial **0** (empty content tables). CSV at `docs/consent_unpublish_stage1.csv` has header only until real rows exist; re-run `unpublish_noncompliant_rows()` / remigrate on a DB with content to populate IDs.

**Verification:** `ruff` clean; `makemigrations --check` OK; `spectacular --validate` **0 errors** (12 pre-existing warnings); **138** pytest passed.

**API shape notes:** Gallery responses add `category`, `event`, `alt_text`, `credit` (additive). Testimonials replace public `student_name` with `display_name` (breaking for FE — regenerate types in STAGE 5). Image variants: original URL only.

**Libraries:** Pinned existing transitive **Pillow==13.0.0** for EXIF strip (not a new dependency family).

### Models

**`GalleryCategory`** (`apps.content`): `name`, `slug` (unique), `display_order`, `is_active`.

**`GalleryItem`** adds: `category` FK null, `event` FK null, `contains_minors` default True, `consent_confirmed` default False, `consent_note`, `consent_confirmed_by`, `consent_confirmed_at`, `alt_text` (required to publish), `credit` nullable. Default `is_published` changes to **False**.

**`Event`** cover: same consent/alt/credit fields. Rule applies only when `image` is set.

**`Testimonial`:** `display_name` (blank; no migration backfill), same consent fields, `alt_text`/`credit` when image present. Publish requires non-empty `display_name` + consent rule (+ `alt_text` if image).

### Publish rule

Shared helper `apps.content.publishing`. Enforce in model `clean()`/`save()`, admin (`full_clean` + confirm-consent action), and public querysets (defense in depth: never trust `is_published` alone).

### Migration

1. Schema + data migration.  
2. Unpublish non-compliant published rows (gallery, testimonials always if published; events only if cover image fails rule).  
3. Write `docs/consent_unpublish_stage1.csv` (`model,id,title,previous_is_published`) — testimonial `title` column is blank (no `student_name`).  
4. Reverse restores `is_published` from CSV.  
5. Report counts in STAGE 1 handoff.

### API

- `GET /api/v1/content/gallery/?category=&event=&page=` — stable order `display_order`, `-created_at`.  
- `GET /api/v1/content/gallery-categories/` — active categories.  
- Gallery fields: `id`, `title`, `image`, `description`, `display_order`, `category`, `event`, `alt_text`, `credit`.  
- Testimonial public fields (exact): `id`, `display_name`, `course_name`, `text`, `video_url`, `image`, `rating`, `display_order`.  
- Image variants: **not provided**; document original URL only.

### EXIF / upload limits (D8)

- `common.media.sanitize_image_file` — strip metadata, enforce `MEDIA_IMAGE_MAX_BYTES` / `MEDIA_IMAGE_MAX_DIMENSION`.  
- Wired on GalleryItem, Event, Testimonial, Faculty saves.

### AuditLog

`gallery.consent_confirmed`, `gallery.unpublished`, `event.consent_confirmed`, `event.unpublished`, `testimonial.consent_confirmed`, `testimonial.unpublished`.

---

## STAGE 2 — Enquiry / contact consent (DPDP) — DONE

### STAGE 2 handoff (2026-11-30)

**Migration:** `communications.0006_enquiry_contact_consent` — adds nullable consent fields; existing rows keep `consent_given=NULL` (unknown). No data anonymised by this migration.

**Settings:** `IP_HASH_KEY` (required in production; ≠ `SECRET_KEY`; min 32 chars), `PUBLIC_CONSENT_TEXT_VERSION`, `PUBLIC_PRIVACY_POLICY_VERSION`, `ENQUIRY_RETENTION_DAYS=365`, `CONTACT_RETENTION_DAYS=365`.

**Command:** `python manage.py purge_enquiries --dry-run` | `--execute` (exactly one). Anonymises unconverted enquiries (`status != ENROLLED`) and contact messages past retention; never deletes. Beat entry `weekly-enquiry-retention-dry-run` runs with `dry_run=True` only.

**Verification:** ruff clean; makemigrations --check OK; spectacular 0 errors; **148** pytest passed. `--execute` not run against real/prod data.

**FE impact:** public enquiry/contact POSTs must send `consent_given: true` (STAGE 5 typegen/forms).

### Models (`AdmissionEnquiry`, `ContactMessage`)

| Field | Type | Notes |
|-------|------|--------|
| consent_given | BooleanField null=True | **Required True** on public create; existing rows stay `NULL` (unknown) |
| consent_text_version | CharField | from settings |
| consent_given_at | DateTime | server `timezone.now()` on create |
| consent_ip_hash | CharField(64) | HMAC-SHA256 with **`IP_HASH_KEY`**; blank if IP missing |
| privacy_policy_version | CharField | from settings |

### IP hash & retention (D5)

- Setting `IP_HASH_KEY` — required in production; never derived from `SECRET_KEY`. Rotation: set new key → new hashes only for new submissions; old hashes remain opaque. Document in RUNBOOK (STAGE 5).  
- `ENQUIRY_RETENTION_DAYS = 365` (and contact); applies to **unconverted** enquiries / contact messages only. Admitted student PII lives on student/guardian models.  
- Management command + Celery task with `--dry-run` / `--execute`; anonymize + AuditLog. Do not run execute on real data in STAGE 2.

### Public serializers

Reject without `consent_given=true`; set timestamps/versions server-side; hash IP; no enquiry PII on public GETs.

---

## STAGE 3 — Faculty↔branch & course structure — DONE

### STAGE 3 handoff (2026-11-30)

**Migration:** `academics.0008_faculty_branch_course_public` — `FacultyBranch`, course `fee_overview` / age fields, level `short_description`. No row deletions.

**Public field lists** locked in `apps.academics.serializers` + tests. `schedule_overview` omits enrollee counts and `Batch.teacher`. Faculty exposes `bio_short` (≤280), not full `bio`.

**Verification:** ruff · makemigrations --check · spectacular 0 errors · full pytest passed.

### Fee display vs billing (D7)

| Field | Purpose |
|-------|---------|
| `Course.fee_overview` | Editorial public blurb for the website |
| `Course.monthly_fee` | **Deprecated** legacy paise field; still exposed until FE migrates; **remove after FE migrates** |
| `fees.FeePlan` / invoices | Source of truth for billing — **not** linked to public display |

Admin keeps `fee_overview` in sync manually with published pricing; public site must never read FeePlan.

---

## STAGE 4 — Demo class booking — DONE

### STAGE 4 handoff (2026-11-30)

**Migration:** `communications.0007_demo_booking`. Endpoint `POST /api/v1/communications/demo-bookings/` (create-only). Throttle `demo_booking` 5/hour. Status always `REQUESTED` on create.

**notify():** admin alert `demo_booking_admin_alert` (EMAIL); confirm `demo_booking_confirmed` EMAIL approved + WhatsApp DRAFT. Unapproved WA → Message SUPPRESSED with `error_detail="template not approved"`; email still queued. Idempotency keys `demo_booking:{id}:admin_alert` / `:confirmed`.

**Verification:** full pytest + ruff + makemigrations --check + spectacular 0 errors.

### Meta WhatsApp copy to submit (DRAFT until approved)

Template key `demo_booking_confirmed` (WhatsApp):

> Hello {{parent_name}}, your demo class for {{course_title}} is confirmed for {{confirmed_slot}}. Reply STOP to opt out.

### Conversion TODO

Marking a booking `CONVERTED` does **not** create a `StudentProfile`. Complete admission via the existing student/enrolment admin flow, then mark converted and note the student id in `notes`.

---

## STAGE 5 — Cleanup & handoff — DONE

See **`docs/PUBLIC_SITE_BACKEND_FINAL.md`** for migrations, FE touch list, and deferred items.

- `backend/schema.yml` regenerated (0 errors); CI diffs committed schema vs generated.
- Docs: `API.md`, `PERMISSIONS.md`, `CONTENT_GUIDE.md`, `RUNBOOK.md`.
- Seed: categories, confirmed/unconfirmed gallery + testimonial, demo booking REQUESTED.
- Permissions matrix: demo-booking POST + public gallery GET.
- FE: `npm run generate:api` run; **no** hand edits to React forms/pages (listed in final report).

---

## Verification commands (every implementation stage)

```text
docker compose run --rm backend bash -c "pip install -q -r requirements/dev.txt && ruff check . && python manage.py makemigrations --check && python manage.py spectacular --file /tmp/schema.yml --validate && pytest -q"
```

Then commit; STOP.

---

## Out of scope (explicit)

- Razorpay / fee allocation / refunds implementation  
- Meta/Twilio direct calls  
- Changing attendance or payment authorization matrix except documenting new public POST  
- Achievements dedicated model (keep CMS `pages`)  
- Frontend UI for new filters/fields (types regen report only in STAGE 5)

---

## Status

- STAGE 0: plan approved with D1–D10 locked.  
- STAGE 1: **complete**.  
- STAGE 2: **complete**.  
- STAGE 3: **complete**.  
- STAGE 4: **complete**.  
- STAGE 5: **complete** — public-site backend gaps closed on this branch.
