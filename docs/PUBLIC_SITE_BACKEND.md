# Public-site backend plan (STAGE 0 — awaiting approval)

**Branch:** `public-site-backend` (cut from `public-site` tip `fac5c07`; `main` does not yet contain the public-site merge — rebase onto `main` after that merge if needed)  
**Date:** 2026-11-30  
**Scope:** Close backend gaps listed in `docs/PUBLIC_SITE_FINAL_REPORT.md`. No payment/messaging-provider/authz changes except where listed. No frontend edits (STAGE 5 only regenerates OpenAPI types and reports FE touchpoints).

**Existing helpers we will reuse (not reinvent):**

- `apps.accounts.services.log_audit_event` / `AuditLog`
- `apps.communications.services.notify` (sole outbound path)
- `AdmissionEnquiry` / `ContactMessage` honeypot + `EnquiryRateThrottle` / `ContactRateThrottle`
- Academics `Level`, `Batch`, `Faculty`, `Branch`, `Course` models
- Accounts `ConsentRecord` (PHOTO / WHATSAPP / DATA_PROCESSING) — used for enrolled guardians; **anonymous enquiry consent stays on the enquiry/contact rows** because there is no `GuardianProfile` yet

---

## Decisions for you (approve or amend before STAGE 1)

| # | Topic | Safest default if you say nothing |
|---|--------|-----------------------------------|
| D1 | **Existing gallery / testimonial / event cover rows** | Migration sets `is_published=False` for any row that cannot satisfy the new publish rule (minors + no consent, or missing `alt_text`). Report counts in STAGE 1. |
| D2 | **`contains_minors` default** | `True` (opt-out of “no minors” rather than opt-in). |
| D3 | **Event cover photo** | Consent fields live **on `Event`** (same rules as gallery). No separate EventMedia model in this pass. Gallery `event` FK links extra photos to an event. |
| D4 | **Testimonial public name** | Add `display_name`; public API returns **only** `display_name` (not `student_name`). Existing published rows: copy `student_name` → `display_name`, then **unpublish** until consent confirmed. |
| D5 | **Enquiry IP retention** | Store **HMAC-SHA256** of client IP with `settings.CONSENT_IP_HASH_KEY` (required in production; derived from `DJANGO_SECRET_KEY` only in local/test). Never store raw IP on enquiry/contact. Retention default **730 days**. |
| D6 | **Demo booking app home** | Model + public POST under **`apps.content`** at `/api/v1/content/demo-bookings/` as specified. Creates/links an `AdmissionEnquiry` for CRM continuity. |
| D7 | **Course fee display** | Add `fee_overview` (text). Keep existing `monthly_fee` (paise) on the model for now; public serializer continues to expose `monthly_fee` **and** `fee_overview` until the FE migrates — document that `fee_overview` is editorial and **not** FeePlan. |
| D8 | **Image variants** | **No new image-processing library.** Public API returns the stored file URL only; document that responsive variants are a FE/`next/image` concern unless we later add a worker. |
| D9 | **Enrolled-count threshold on schedule** | Omit enrollee counts from public `schedule_overview` entirely (safest; no threshold maths). |
| D10 | **Demo confirmation WhatsApp** | Create `MessageTemplate` key `demo_booking_confirmed` as **DRAFT** + EMAIL channel active for staff/guardian email where possible; WhatsApp blocked until Meta approval (existing notify rules). |

Reply with any overrides, then say **continue** for STAGE 1.

---

## STAGE 1 — Gallery consent & categories (privacy-critical)

### Models

**`GalleryCategory`** (`apps.content`)

| Field | Type | Notes |
|-------|------|--------|
| name | CharField | |
| slug | SlugField unique | |
| display_order | PositiveInteger | default 0 |
| is_active | Boolean | default True |

**`GalleryItem`** — add:

| Field | Type | Default / notes |
|-------|------|-----------------|
| category | FK → GalleryCategory | null=True, SET_NULL |
| event | FK → Event | null=True, SET_NULL, related_name=`gallery_items` |
| contains_minors | Boolean | **default True** |
| consent_confirmed | Boolean | default False |
| consent_note | TextField | blank; who/how |
| consent_confirmed_by | FK User | null, SET_NULL |
| consent_confirmed_at | DateTime | null |
| alt_text | CharField(255) | blank on DB; **required to publish** |
| credit | CharField(255) | blank/null |

**Publish rule (single helper, e.g. `content.publishing.can_publish_media(obj) → bool`):**

- If `contains_minors` and not `consent_confirmed` → cannot publish  
- If `alt_text` blank → cannot publish  
- Else OK  

Enforce in:

1. **Model `clean()` / `save()`** — if `is_published` and not `can_publish_media`, raise `ValidationError` (or force `is_published=False` + raise in admin path; prefer **hard ValidationError** so admin cannot bypass).  
2. **Serializer validation** for any write API (admin uses model form).  
3. **Admin** — `save_model` calls `full_clean()`; list filter “publish-blocked”; readonly consent audit fields except via an explicit “Confirm consent” admin action that sets confirmed_by/at and writes AuditLog.  
4. **Public queryset** — defense in depth:  
   `is_published=True` **AND** `can_publish_media` (Q: `~Q(contains_minors=True) | Q(consent_confirmed=True)`, and `alt_text` non-empty). Never trust `is_published` alone.

**`Event`** — add the same consent/alt/credit fields for the **cover** `image` (nullable image already). Publishing an event with an image requires the same rule; events without image ignore media consent fields.

**`Testimonial`** — add:

| Field | Type | Notes |
|-------|------|--------|
| display_name | CharField | guardian-approved public name |
| contains_minors | Boolean | default True |
| consent_confirmed | Boolean | default False |
| consent_note / _by / _at | same as gallery | |
| (image uses same publish rule if present) | | |

Public serializer fields: `id`, `display_name`, `course_name`, `text`, `video_url`, `image`, `rating`, `display_order` — **not** `student_name`.

### Migration behaviour

1. Add fields with safe defaults.  
2. Data migration:  
   - For each `GalleryItem` where `not can_publish_media(item)`: set `is_published=False`.  
   - Same for `Testimonial` and `Event` (if image present and rule fails; if no image, event publish unchanged).  
   - Testimonials: `display_name = student_name` where blank.  
3. STAGE 1 report prints **counts** of rows unpublished (by model). No silent re-publish.

### API

- `GET /api/v1/content/gallery/?category=<slug>&event=<slug|uuid>&page=`  
- Ordering: `display_order`, `-created_at` (stable).  
- Response adds: `category` (slug or nested `{slug,name}`), `event` (slug nullable), `alt_text`, `credit`. Keep `id`, `title`, `image`, `description`, `display_order` for FE compatibility.  
- Categories list endpoint (optional small): `GET /api/v1/content/gallery-categories/` active only — **or** embed category on items only (prefer **list endpoint** for FE filters).  

### AuditLog actions

- `gallery.consent_confirmed` / `gallery.unpublished` / `event.consent_confirmed` / `testimonial.consent_confirmed` (and unpublish variants) via `log_audit_event`.

### Tests

- Cannot save `is_published=True` without consent when minors.  
- Admin `full_clean` blocks bypass.  
- Public list never returns blocked rows even if DB row flipped manually in test.  
- Migration test: factory rows → after migrate, unpublished counts.  
- Filter by category/event.  
- Testimonial public payload has `display_name`, omits `student_name`.

---

## STAGE 2 — Enquiry / contact consent (DPDP)

### Models (`AdmissionEnquiry`, `ContactMessage`)

| Field | Type | Notes |
|-------|------|--------|
| consent_given | BooleanField null=True | **Required True** on public create; existing rows stay `NULL` (unknown) |
| consent_text_version | CharField | e.g. `privacy-2026-11-30` from settings |
| consent_given_at | DateTime | server `timezone.now()` on create |
| consent_ip_hash | CharField(64) | HMAC-SHA256 hex; blank if IP missing |
| privacy_policy_version | CharField | same or separate setting key |

### Public serializers

- Accept write-only `consent_given=true` (reject false/missing with 400).  
- Do **not** trust client timestamps; set `consent_given_at` server-side.  
- Set versions from `settings.PUBLIC_PRIVACY_POLICY_VERSION` / `PUBLIC_CONSENT_TEXT_VERSION`.  
- Hash IP from `request` in serializer context.  
- Response body remains create acknowledgement only (no PII dump beyond what exists today).

### Retention

- Setting: `ENQUIRY_RETENTION_DAYS = 730` (and contact uses same or `CONTACT_RETENTION_DAYS`).  
- Management command: `purge_enquiries --days=N --dry-run` (default dry-run required flag pair: `--dry-run` / `--execute`).  
- Celery beat entry (documented; enabled in schedule as **disabled comment or low-risk weekly** — prefer **registered task + docs**, schedule in beat DB via seed note; do not auto-delete prod data).  
- On execute: anonymize or delete (safest: **anonymize** phone/email/names/message → placeholders, keep consent metadata for audit) + `log_audit_event` per batch.  
- **Do not run execute in STAGE 2 verification against real data.**

### Tests

- POST without consent → 400.  
- POST with consent → 201 and fields set; `consent_given` never True on old fixtures.  
- Dry-run command changes 0 rows; execute anonymizes in test DB.  
- No enquiry fields on any public GET schema.

---

## STAGE 3 — Faculty↔branch & course structure

### FacultyBranch

```
faculty FK, branch FK, is_primary bool, unique (faculty, branch)
```

- Admin inline on Faculty.  
- Public `FacultySerializer`: add `branches: [{id, slug, name}]`.  
- Public `BranchSerializer`: add `faculty: [{id, name, role, image, bio_short}]` where `bio_short` is truncated `bio` (e.g. 280 chars) — exact field list locked in tests.  
- Only `is_active` faculty / branches.

### Course public enrichment

- **`Level`:** add `short_description` (blank). Nested in course detail: `{name, order, short_description}`.  
- **`Course`:** add `age_group_min`, `age_group_max` (PositiveSmallInteger null), `fee_overview` (TextField blank), keep `duration` / `monthly_fee`.  
- **`schedule_overview`:** serializer method field — from active `Batch` rows for that course:  
  `{days_of_week, time_band: "HH:MM–HH:MM", branch: {slug, name}, level: {name}, mode}`  
  Join public faculty only if we expose teacher as faculty profile link — **Batch.teacher is StaffProfile**, not Faculty. **Safest:** omit teacher from schedule_overview unless a Faculty row is linked later; document gap.  
- Cache: `django.utils.functional.cached_property` or per-request memo on serializer context; **query-count test** with `assertNumQueries` budget.

### Docs

- Note in `PUBLIC_SITE_BACKEND.md` / CONTENT_GUIDE: `fee_overview` vs FeePlan / `monthly_fee` — editorial sync is admin responsibility.

### Tests

- Exact `Meta.fields` / `to_representation` keys asserted for Branch, Course, Faculty public serializers.  
- M2M faculty appears on branch and vice versa.  
- Schedule omits enrollee counts and staff personal phones.

---

## STAGE 4 — Demo class booking

### Model `DemoBooking` (`apps.content`)

| Field | Notes |
|-------|--------|
| enquiry | FK AdmissionEnquiry PROTECT |
| course | FK Course PROTECT |
| branch | FK Branch null |
| preferred_date | Date (future, ≤ today+60) |
| preferred_time_band | MORNING / AFTERNOON / EVENING |
| alternative_note | Text blank |
| status | REQUESTED / CONFIRMED / COMPLETED / CANCELLED / NO_SHOW / CONVERTED |
| confirmed_slot_at | DateTime null |
| handled_by | FK User null |
| notes | internal Text |
| (+ TimeStamped) | |

### Public API

- `POST /api/v1/content/demo-bookings/`  
- AllowAny + honeypot `website` + throttle scope `demo_booking` (new rate, e.g. 5/hour)  
- Consent fields same as enquiry (or require creating enquiry with consent in one transaction)  
- Body: student/guardian contact fields (create enquiry), course id/slug, branch optional, preferred_date, time_band, note  
- **Never** auto-CONFIRMED  
- Response: `{id, status: REQUESTED}` only (no third-party data)

### Admin

- List/filter by status, date, course, branch  
- Actions: confirm (sets status + `confirmed_slot_at` + AuditLog), cancel, mark converted  
- Conversion: document manual link to existing admission/student create; `TODO` in docs if no automated student create API — **do not invent enrolment bypass**

### Notifications (`notify` only)

1. On create: email to configured ops recipient (`settings.DEMO_BOOKING_ALERT_EMAIL` or first ADMIN user) — template key `demo_booking_admin_alert` (EMAIL, TRANSACTIONAL). Recipient may be a staff User.  
2. On admin confirm: `demo_booking_confirmed` to guardian phone/email user — DRAFT WhatsApp + EMAIL; sends follow existing approval gates.  
3. Idempotency keys: `demo_booking:{id}:admin_alert`, `demo_booking:{id}:confirmed`.

### Tests

- Validation (past date, >60 days, missing consent, honeypot).  
- Throttle.  
- No auto-confirm.  
- notify idempotency.  
- Admin-only status changes (permission).  
- Public GET of other bookings does not exist / 404.

---

## STAGE 5 — Cleanup & handoff

- `manage.py spectacular --validate` zero errors; confirm backend CI already fails on schema errors (add if missing).  
- Update `docs/API.md`, `docs/PERMISSIONS.md` (+ matrix rows for demo-booking POST), `docs/CONTENT_GUIDE.md` (consent publish checklist), `docs/RUNBOOK.md` (withdraw consent → unpublish → verify public API → CDN/cache notes).  
- Extend `seed` (DEBUG only): categories, confirmed + unconfirmed gallery items, demo booking REQUESTED.  
- Run `frontend` `npm run generate:api`; **report** which FE files need updates; do not edit FE.  
- Final report: migrations + row counts, tests, deferred items.

---

## Verification commands (every implementation stage)

PowerShell / Docker (same as hardening):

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

## STAGE 0 status

Plan written. **No model or API code changed yet.** Awaiting approval of D1–D10 and “continue”.
