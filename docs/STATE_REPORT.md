# Perin Devi Natyalayam — Platform State Report

**Date:** 2026-11-29  
**Auditor mode:** READ-ONLY (no product code/config/migration changes)  
**Branch audited:** `phase-4-communications` @ `a467f2f`  
**Host:** Windows 10 / PowerShell; Docker Desktop daemon **not running**

Labels: **PASS** (verified with evidence), **FAIL** (verified broken), **PARTIAL**, **MISSING**, **UNVERIFIED** (could not check — reason given).

---

## 1. Git and project state

### Branch / working tree

| Item | Result |
|------|--------|
| Current branch | `phase-4-communications` |
| Local branches | `main`, `master`, `phase-2-academics`, `phase-3-fees`, `phase-4-communications` |
| Remote | `origin/main` only (`remotes/origin/main`) |
| Uncommitted | Untracked only: `frontend/.env.example`, `frontend/AGENTS.md`, `frontend/CLAUDE.md` |

**Commands:**

```text
git branch -a
git status
git log -15 --oneline
git log origin/main..phase-4-communications --oneline
```

**Last 15 commits (one-line):**

```text
a467f2f feat: phase 4 STAGE 7 - ops security and docs
e759ccd feat: phase 4 STAGE 6 - frontend communications portal
9f33283 feat: phase 4 STAGE 5 - certificates with public verification
dbc5d6b feat: phase 4 STAGE 4 - broadcasts
3c7828b feat: phase 4 STAGE 3 - event wiring and tracked join links
aa4d0fe feat: phase 4 STAGE 2 - provider webhooks for whatsapp and ses
98c734b feat: phase 4 STAGE 1 - communications core models, services, tasks and OTP integration
0f03b00 docs: phase 4 STAGE 0 - communications architecture and whatsapp templates
fef2608 feat: phase 3 STAGE 6 - final hardening, audit logs, and bugfixes for dues module
9a6edce feat: phase 3 STAGE 4 - receipt pdf generation and dues dashboard
799792b feat: phase 3 STAGE 3 - payments and razorpay integration
0fb1322 feat: phase 3 STAGE 2 - invoicing
33a3ef7 feat: phase 3 STAGE 1 - fee configuration models
2623d26 feat: phase 2 STAGE 7 - seed data, docs, CI
6e52de1 feat: phase 2 STAGE 4 - authorization hardening
```

**Important work only local (not on `origin/main`):** **PARTIAL / risk**

- `origin/main` and local `main` tip: `0f03b00` (Phase 4 STAGE 0 docs only).
- **7 commits** on `phase-4-communications` are **not pushed** (Stages 1–7: communications core, webhooks, join links, broadcasts, certificates FE/API wiring, portal, ops docs).
- `master` is an old Create-Next-App tip (`c381ac1`) and is **not** an ancestor of current work.
- Phase 2/3 feature history is already reachable from `origin/main` via the STAGE 0 tip; Phase 4 implementation is the main “local-only” risk.

### Installed versions

| Component | Installed | Declared / notes | Status |
|-----------|-----------|------------------|--------|
| Python (venv) | 3.11.9 | CI uses 3.12; Dockerfile `python:3.12-slim` | **PARTIAL** — local/CI/image mismatch |
| Node | v24.11.1 | CI Node 20; frontend railway `nodejs_20` | **PARTIAL** |
| npm | 11.7.0 | — | PASS |
| Django | 5.1.4 | `requirements/base.txt` 5.1.4 | PASS |
| DRF | 3.15.2 | 3.15.2 | PASS |
| Celery | 5.4.0 | 5.4.0 | PASS |
| django-celery-beat | 2.7.0 | 2.7.0 | PASS |
| razorpay (pip) | **2.0.1** | `requirements/base.txt` pins **1.4.1** | **FAIL** — drift |
| Next.js | 16.3.8 | package.json 16.3.8 | PASS |
| React / React DOM | 19.2.8 | 19.2.8 | PASS |
| Tailwind | 4.3.3 | ^4 | PASS |
| TypeScript | (dev) ^5; `tsc --noEmit` OK | — | PASS |
| weasyprint | 63.1 declared | **Broken on this Windows host** (missing `libgobject-2.0-0`) | **FAIL** locally / **UNVERIFIED** in Linux image |
| pip-audit | **not installed** | — | **UNVERIFIED** (tool missing) |
| coverage / pytest-cov | **not installed** | — | **UNVERIFIED** (no coverage %) |

### Security audits

**pip-audit:** **UNVERIFIED** — `pip-audit` not on PATH / not installed.

**npm audit (frontend):** **FAIL** (advisories present)

```text
22 vulnerabilities (14 moderate, 7 high, 1 critical)   # full tree
16 vulnerabilities (8 moderate, 7 high, 1 critical)  # --omit=dev
```

Notable packages named: `qs` (moderate), `systeminformation` (high), `undici` (high), `zod` (high). Most appear transitive via tooling (`shadcn` / install-time deps); production Next runtime exposure **UNVERIFIED** without a dependency tree review.

---

## 2. Health checks

### Backend pytest

**Against configured Postgres (`pdn`@localhost):** **FAIL** (environment)

```text
FATAL: password authentication failed for user "pdn"
=================== 3 passed, 1 warning, 45 errors in 7.66s ===================
```

Port 5432 is listening under a different Postgres instance; Docker Compose (expected `pdn`/`pdn`) was unavailable (`dockerDesktopLinuxEngine` pipe missing).

**Against SQLite via env-only `DATABASE_URL` override (no file edits):**

```text
pytest -q --tb=line
============ 3 failed, 45 passed, 24 warnings in 143.10s ============
```

| Metric | Value | Label |
|--------|-------|-------|
| Passed | 45 | PARTIAL suite green |
| Failed | 3 | FAIL |
| Skipped | 0 | — |
| Coverage % per app | N/A | **UNVERIFIED** — coverage not installed |

**Failures (with Redis down / WeasyPrint missing on Windows):**

1. `apps/fees/test_payments.py::test_webhook_signature_and_idempotency` — webhook returns **500** because `generate_receipt_task.delay()` connects to Redis inside the capture transaction (`kombu.exceptions.OperationalError` / Redis 10061).
2. `apps/attendance/tests.py::test_leave_approval` — `Attendance.DoesNotExist` (logic/test failure independent of Redis).
3. `apps/communications/tests.py::test_broadcast_lifecycle` — `assert 0 == 1` on `Broadcast.sent_count`.

**Re-run with Redis available:** **UNVERIFIED** (Docker/Redis not running). With `generate_receipt_task.delay` mocked + `ALLOWED_HOSTS` fixed, webhook path **did** pass in a one-off experiment (see §6).

### ruff

```text
ruff check .
Found 36 errors.
```

**FAIL.** Dominant issues: many `E402` mid-file imports (academics/communications staged append style), `B904`, `DJ001`, unused vars (`F841`), `E712` in tests.

### makemigrations --check

```text
python manage.py makemigrations --check --dry-run
No changes detected
EXIT_MAKE: 0
```

**PASS.**

### migrate on fresh database

SQLite fresh DB via env override:

```text
... Applying fees.0004_receipt_receiptcounter... OK
... Applying sessions.0001_initial... OK
EXIT_MIG: 0
```

**PASS** (SQLite). **UNVERIFIED** on Postgres (auth failure / Docker down).

### `check --deploy` (production settings)

```text
System check identified 18 issues (0 silenced).
EXIT: 0
```

Includes `security.W009` (short SECRET_KEY used for the audit run) and many `drf_spectacular.W001/W002` serializer/path warnings. **PARTIAL** (runs, but noisy / not clean).

### Schema generation

```text
python manage.py spectacular --file ...
Schema generation summary:
Warnings: 10 (3 unique)
Errors:   68 (14 unique)
EXIT_SPEC: 0
```

**PARTIAL** — file written, but many views ignored (APIViews without serializers; `PaymentViewSet` missing `serializer_class`).

### Frontend lint

```text
npm run lint
✖ 9 problems (1 error, 8 warnings)
EXIT_LINT: 1
```

**FAIL.** Error: `react-hooks/set-state-in-effect` in `frontend/app/portal/admin/broadcasts/page.tsx:40`. Warnings: unused `err` / `Button`.

### Frontend type-check

```text
npx tsc --noEmit
EXIT_TSC: 0
```

**PASS.**

### Frontend build

```text
npm run build
✓ Compiled successfully
✓ Generating static pages (13/13)
EXIT: 0
```

Routes reported: `/`, `/login`, `/portal`, `/portal/admin`, `/portal/admin/broadcasts`, `/portal/admin/certificates`, `/portal/student`, `/portal/student/dues`, `/portal/student/preferences`, `/portal/teacher`, `/verify/[id]`. **PASS.**

---

## 3. Configuration and secrets

### Settings / env vars the code reads

**Declared in settings modules (`base` / `local` / `production`):**  
`DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `DATABASE_URL`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, `SENTRY_DSN`, `FRONTEND_URL`, `REDIS_URL` / `CELERY_BROKER_URL` / `CELERY_RESULT_BACKEND`, `DJANGO_LOG_LEVEL`, cookie domains, AWS S3 suite, email SMTP suite, Sentry sample rates.

**Used via `getattr(settings, …)` / `settings.X` in apps but NOT defined in settings modules:**

| Attribute | Used in | In `.env.example`? |
|-----------|---------|--------------------|
| `USE_FAKE_PAYMENT_GATEWAY` | `fees/gateways.py` | **No** |
| `USE_FAKE_COMMUNICATIONS` | `communications/clients.py`, `tasks.py` | **No** |
| `RAZORPAY_KEY_ID` / `KEY_SECRET` / `WEBHOOK_SECRET` | fees | KEY_ID/SECRET yes; **WEBHOOK_SECRET no** |
| `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_API_VERSION` | clients | **No** (Twilio vars present instead — different provider) |
| `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN` | webhooks | **No** |
| `TWILIO_*` | in `.env.example` only | Declared in example; **not read by settings/code path found** |

**Gaps:** **FAIL** — fake flags and Meta WhatsApp / Razorpay webhook secret are not first-class settings; env vars alone do not wire them. Twilio example vars look stale vs Cloud API client code.

### Production boot / fake flags / empty secrets

| Experiment | Result | Label |
|------------|--------|-------|
| Production settings + missing `DJANGO_SECRET_KEY` (`.env` temporarily renamed) | `ImproperlyConfigured: Set the DJANGO_SECRET_KEY environment variable` | **PASS** (refuses) |
| Production import with process env empty but `.env` present | Boots using `.env` values | **PARTIAL** — easy to think “empty env” when file still supplies secrets |
| `USE_FAKE_PAYMENT_GATEWAY` / `USE_FAKE_COMMUNICATIONS` set only as OS env | `getattr(settings, …, False)` → **`NOT_DEFINED` / always False** | **FAIL** — flags cannot be enabled via env without monkeypatch/settings assignment |
| Production + fake flags “on” via env | No effect; real Razorpay/WhatsApp clients still selected when keys present | **FAIL** for intended safety switch |

### Committed secrets scan

```text
git grep -n -i -E "(api[_-]?key|secret[_-]?key|...)" ...
git log -S "rzp_live" / "sk_live" / "AKIA" / "BEGIN PRIVATE KEY"
git ls-files '*\.env'; git check-ignore -v backend/.env
```

| Finding | Label |
|---------|-------|
| `backend/.env` gitignored | **PASS** |
| Placeholder secrets in CI, Docker Compose, Dockerfile collectstatic, `.env.example` | **PASS** (placeholders) |
| Seed/test phones like `+919000000001`, `+919876543210` in seed/tests/login placeholder | **PASS** as fixtures (not real customer data identified) |
| No `rzp_live` / `sk_live` / `AKIA` / private key hits in `git log -S` | **PASS** (no history hit for those patterns) |
| Real production secrets in git | **UNVERIFIED** for everything outside the patterns searched |

---

## 4. Data model

Money fields use **integer paise** (`PositiveIntegerField` / `IntegerField`) — **PASS** (no Float/Decimal money).  
`Course.monthly_fee` exists on public serializer — type not re-opened here; treat as non-ledger marketing fee field (**PARTIAL** review).

### Compact inventory

| App | Model | Key fields / constraints | Notes |
|-----|-------|--------------------------|-------|
| accounts | User | UUID PK, role, unique phone | |
| accounts | GuardianProfile | OneToOne User, opt-ins | |
| accounts | StudentProfile | SoftDelete; unique `student_id`; DOB; medical_notes; FK guardian CASCADE; branch PROTECT | medical_notes staff-intended |
| accounts | StaffProfile | is_teacher; **can_record_payments** | |
| accounts | StudentIDCounter | per branch/year | |
| accounts | ConsentRecord / AuditLog | | |
| academics | Branch, Course, Faculty | SoftDelete; public read | Branch phone/email public |
| academics | Level, Batch, Holiday | | |
| academics | Enrollment | **UniqueConstraint** active student+batch | **PASS** |
| academics | ClassSession | unique batch+starts_at | |
| academics | **Certificate** | UUID PK; student/course FKs; PDF | **Duplicate concept** |
| attendance | Attendance | **unique session+student** | **PASS** |
| attendance | SessionJoin, LeaveRequest | | |
| fees | FeePlan/Item/Concession/TaxConfig/Assignment | SoftDelete on several; amounts in paise | |
| fees | Invoice | SoftDelete; unique invoice_number; **unique student+plan+period** (conditional) | **PASS** |
| fees | InvoiceCounter / ReceiptCounter | FY counters with `select_for_update` | |
| fees | Payment | **no SoftDelete**; CASCADE from student; statuses include REFUNDED | Hard-delete risk |
| fees | Allocation, PaymentEvent | event_id unique | |
| fees | Receipt | unique receipt_number; **FK payment CASCADE, not OneToOne** | **one receipt/payment not DB-enforced** |
| communications | AdmissionEnquiry, ContactMessage | public create | PII intake |
| communications | MessageTemplate, NotificationPreference, Message, MessageEvent, SuppressionEntry, Broadcast, RawWebhookPayload, InboundMessage | idempotency on Message | |
| content | Page, Event, GalleryItem, Testimonial | public published | |
| certificates | **Certificate** | verification_code unique; denormalized names | **Duplicate of academics.Certificate** |
| analytics | *(empty file)* | | **MISSING** models |

### Spec constraint checklist

| Spec | Status |
|------|--------|
| Invoice per student-plan-period | **PASS** (`unique_invoice_per_student_plan_period`) |
| One receipt per payment | **PARTIAL** — task checks `payment.receipts.exists()`; **no unique/OneToOne** |
| One attendance per session-student | **PASS** |
| One active enrollment per student-batch | **PASS** |
| Hard deletes of financial rows | **FAIL** risk — `Payment`/`Receipt`/`Allocation`/`PaymentEvent` lack SoftDelete; student CASCADE can wipe ledger |

### Duplicate Certificate models

**FAIL** — `apps.academics.models.Certificate` (used by issue/verify under `/api/academics/certificates/...` and admin portal) **and** `apps.certificates.models.Certificate` (public `/api/certificates/verify/?code=`). Frontend verify page calls academics path.

---

## 5. API surface and permissions

### Prefix inconsistency — **FAIL**

From `config/urls.py`:

| Prefix | Apps |
|--------|------|
| `/api/v1/` | accounts, attendance, fees (`payments/`) |
| `/api/academics/` | academics (+ cert issue/verify) |
| `/api/content/` | content |
| `/api/communications/` | communications |
| `/api/certificates/` | legacy/alternate cert verify |
| `/health/`, `/api/schema/`, `/api/docs/`, `/admin/` | ops/docs |

### Endpoint map (from real URL conf + viewsets)

Throttles: global DRF `AnonRateThrottle` 60/min, `UserRateThrottle` 120/min (local relaxed); OTP request has dedicated throttle class.

| Method | Path | Auth | Roles / notes |
|--------|------|------|---------------|
| POST | `/api/v1/auth/request-otp/` | AllowAny | OTP throttle |
| POST | `/api/v1/auth/verify-otp/` | AllowAny | |
| POST | `/api/v1/auth/login/` | AllowAny | |
| POST | `/api/v1/auth/logout/` | IsAuthenticated | |
| GET | `/api/v1/auth/me/` | IsAuthenticated | |
| GET | `/api/v1/auth/csrf/` | AllowAny | |
| CRUD-ish | `/api/v1/attendance/sessions/` … roster/bulk_mark | IsAuthenticated | scoped |
| POST | `/api/v1/attendance/sessions/<uuid>/join/` | IsAuthenticated | |
| CRUD | `/api/v1/attendance/leaves/` | IsAuthenticated | scoped |
| GET | `/api/v1/attendance/summary/` | IsAuthenticated | |
| GET | `/api/v1/payments/invoices/` | IsAuthenticated | admin/staff(flag)/scoped |
| POST | `/api/v1/payments/orders/` | IsAuthenticated | **scoped students — includes teachers’ batch students** |
| POST | `/api/v1/payments/orders/confirm/` | IsAuthenticated | does **not** mark paid |
| GET | `/api/v1/payments/<pk>/status/` | IsAuthenticated | |
| POST | `/api/v1/payments/razorpay/webhook/` | AllowAny + signature | |
| GET | `/api/academics/courses|branches|faculty/` | AllowAny | |
| POST | `/api/academics/certificates/issue/` | IsAdminUser | |
| GET | `/api/academics/certificates/<id>/verify/` | AllowAny | returns student_name |
| GET/POST | `/api/content/pages|events|gallery|testimonials/` | AllowAny (published) | |
| POST | `/api/communications/enquiries|contact/` | AllowAny | |
| * | `/api/communications/broadcasts/` | IsAdminUser | |
| GET/PATCH | `/api/communications/preferences/` | IsAuthenticated | |
| * | `/api/communications/whatsapp/webhook/` | signature | |
| GET | `/api/communications/join-link/` | IsAuthenticated | signed token |
| GET | `/api/certificates/verify/?code=` | AllowAny | alternate cert model |

### Role access tests (existing + experiments)

| Case | Evidence | Label |
|------|----------|-------|
| Teacher A vs teacher B sessions | `test_sessions_list_scoping` **PASSED**; experiment `teacherA_get_other_session => 404` | **PASS** |
| Guardian other family invoice/payment | experiment `g1_get_inv2 => 404`, `g1_get_pay2_status => 404`; create-order denial in `test_create_order_amount_validation` | **PASS** |
| Student other student summary | experiment `stu1_summary_other => 404` | **PASS** |
| Unauthenticated non-public | experiment 403 on sessions/invoices/me/preferences/issue | **PASS** |
| Guess invoice UUID as other guardian | `g2_guess_inv1 => 404` | **PASS** |
| Public cert UUID guess | bad UUID/path 404; valid returns name | **PASS** (enumeration hardness of UUID) / PII on hit |
| Teacher fee data | invoices list empty without `can_record_payments`; **`teacher_create_order_fake => 200`** creates order for batch student | **FAIL** — teachers can create payment orders |
| `bulk_mark` role gate | code review: no STAFF/ADMIN check; scoped session alone suffices | **FAIL** — guardian/student may mark if session visible |
| Certificates/receipts cross-family API coverage | no dedicated tests found beyond invoice/order | **PARTIAL / MISSING** |
| Full matrix every endpoint × role | not present | **MISSING** |

### Public endpoints — response fields / PII

| Endpoint | Fields (serializers / views) | PII flag |
|----------|------------------------------|----------|
| Courses/Branches/Faculty | title, fees, branch **phone/email**, etc. | Org contact phone/email on branches |
| Content pages/events/gallery/testimonials | titles, media, **student_name** on testimonials | **PARTIAL** — names |
| Academics cert verify | `student_name`, course, level, issue_date, pdf_url | **FAIL** personal name public |
| Certificates app verify | student_name, course_name, grade, … | same |
| Auth OTP/login/csrf | no profile dump | OK |
| Payment webhook | N/A | signature gated |
| Enquiry/contact POST | accepts name/email/phone | intake forms |

Default DRF permission `IsAuthenticatedOrReadOnly` is overridden per view; public list endpoints explicitly `AllowAny`.

---

## 6. Money and messaging correctness

### Payments webhook path (`fees/services_payments.py`, `gateways.py`, `views.py`)

| Check | Evidence | Label |
|-------|----------|-------|
| Raw-body signature before parse | `verify_webhook_signature(body_bytes)` then `json.loads` | **PASS** (code) |
| Constant-time compare | `hmac.compare_digest` in `RazorpayGateway` | **PASS** (code) |
| Idempotency on event id | `PaymentEvent.event_id` unique + early return | **PASS** (code + experiment: replay events=1) |
| `select_for_update` on payment | yes in `handle_payment_webhook` | **PASS** (code) |
| Browser confirm does **not** mark paid | `confirm_order` returns “Waiting for webhook”; experiment `confirm_status CREATED` | **PASS** |
| Server-side amount on order | client sends `amount_paise`; validated against invoice balances when `invoice_ids` provided | **PARTIAL** — not recomputed solely server-side from invoices if ids omitted |
| Overpayment blocked on create | test `test_create_order_amount_validation` (passed in suite) | **PASS** |
| Partial payment | same test | **PASS** |
| Amount mismatch | marks `is_amount_mismatch`, no allocate (`test_webhook_amount_mismatch` passed) | **PASS** |
| Refund workflow | gateway method + docs; **no service/API/workflow implementation found** | **MISSING** |
| Reconciliation job | `PaymentEvent.Source.RECONCILIATION` enum only; no task | **MISSING** |
| Fee statement PDF | receipt PDF only | **MISSING** statement |
| Celery delay inside capture txn | Redis down → **500** and rollback | **FAIL** operational coupling |

**Experiment (Redis mocked):**

```text
first 200 {'status': 'ok'}
status CAPTURED events 1
replay 200 events 1
confirm 200 {'status': 'Signature verified. Waiting for webhook.'}
confirm_status CREATED
```

### Receipts / invoice numbers

| Check | Label |
|-------|-------|
| Sequential per FY inside transaction (`select_for_update`) | **PASS** (InvoiceCounter / ReceiptCounter) |
| Unique invoice/receipt numbers | **PASS** |
| One receipt per captured payment | **PARTIAL** (app check only) |

WeasyPrint receipt generation **FAIL** on this Windows host (library load). Linux Docker image installs pango/cairo — **UNVERIFIED** by running there.

### Messaging

| Check | Label | Evidence |
|-------|-------|----------|
| Sends through `notify()` | **PARTIAL** | OTP WhatsApp path uses `notify`; clients used from `send_message_task` |
| Idempotency keys for automatic messages | **PASS** pattern | e.g. receipt `receipt_issue_{id}`; OTP key exists but **includes OTP plaintext** |
| Opt-in / preferences | **PARTIAL** | preference gates in `notify`; guardian profile required for prefs |
| Opt-out / suppression | **PASS** code + webhook STOP tests (passed) | |
| Quiet hours | **PASS** code; test `test_quiet_hours_delay` passed under SQLite | |
| OTP not stored/logged plaintext | **FAIL** | hashed in cache **PASS**; `idempotency_key=f"otp_{user.id}_{otp}"` stores OTP on Message; `ConsoleOTPDelivery` logs OTP when `DEBUG` |
| Webhook signatures | **PASS** WhatsApp `compare_digest`; empty secret → reject | |
| Email fallback at most once | **PARTIAL** | `_fallback` suffix idempotency; not fully proven against double-failure loops |
| Direct provider calls bypassing `notify` | **PARTIAL** | `send_message_task` calls clients directly (expected after queue); no other Twilio REST sprawl found |

Fake communications flag same settings gap as payments.

---

## 7. Frontend versus backend

### Frontend routes → API → states

| Route | APIs called | States / issues |
|-------|-------------|-----------------|
| `/` | `GET /academics/courses/` | loading via react-query; hard-coded Unsplash hero; “Admissions Open for 2024”; CTAs not linked to real pages |
| `/login` | request-otp, verify-otp, csrf, me | functional OTP UI |
| `/portal` | me (auth) | router hub |
| `/portal/teacher` | sessions, roster, bulk_mark | loading; setState-in-effect |
| `/portal/student` | summary, join, leaves | |
| `/portal/student/dues` | **`fetch("/api/v1/payments/...")` relative to Next origin** | **FAIL** — does not use `NEXT_PUBLIC_API_URL` / axios client; credentials/CSRF likely broken |
| `/portal/student/preferences` | communications preferences | |
| `/portal/admin` | — | **Coming Soon** buttons |
| `/portal/admin/broadcasts` | broadcasts CRUD actions | lint error setState-in-effect |
| `/portal/admin/certificates` | academics issue | |
| `/verify/[id]` | academics verify | |

### Backend capabilities with little/no FE

Enrollment admin, fee plan/invoice admin UI, offline payment recording, receipt download UX, attendance leave approval UI, content CMS pages, analytics, admissions/contact forms consuming public APIs, full public marketing IA.

### Public site checklist

| Page | Status |
|------|--------|
| Home | **PRESENT** (thin) |
| About | **MISSING** |
| Courses list/detail | **MISSING** as routes (home lists courses only) |
| Branches list/detail | **MISSING** |
| Faculty | **MISSING** |
| Events list/detail | **MISSING** |
| Gallery | **MISSING** |
| Testimonials | **MISSING** |
| Admissions form | **MISSING** |
| Contact | **MISSING** |
| Privacy / Terms / Refund | **MISSING** |
| Certificate verification | **PRESENT** `/verify/[id]` |
| sitemap / robots | **MISSING** |
| structured data (JSON-LD) | **MISSING** |

### Mobile / a11y (code inspection only — no device run)

- Home uses `px-4`, responsive type scales — likely OK at 360px for hero text; dual CTA row may wrap tightly (**PARTIAL**).
- Portal tables (teacher roster) risk horizontal overflow at 360px (**PARTIAL**).
- Login inputs have placeholders; label components exist in UI kit — coverage inconsistent.
- Hero uses CSS background image (no `alt`); Inter+Outfit fonts (Inter is a common default-ish choice).
- Focus rings present in shadcn input classes.
- Dark theme forced on `<html className="… dark">`.

---

## 8. Operations and deployment

| Area | Status | Notes |
|------|--------|-------|
| CI (`.github/workflows/ci.yml`) | **PARTIAL** | Backend: ruff + pytest on Postgres+Redis services; Frontend: lint+build. No typecheck job; no pip-audit/npm-audit; triggers on `main` only — **Phase 4 branch not covered until merge** |
| Docker image | **PARTIAL** | Multi-stage, **non-root `pdn`**, HEALTHCHECK hits `/health/`. Size **UNVERIFIED** (Docker down). Compose overrides `user: "0"` (root) for local — contradicts image hardening |
| Railway | **PARTIAL** | `backend/railway.toml`, `frontend/railway.toml`, `docs/DEPLOYMENT.md`. No Celery beat service documented; worker documented |
| DB backups / restore script | **MISSING** | no files found |
| Monitoring / Sentry | **PARTIAL** | optional `SENTRY_DSN` in production; `send_default_pii=False` |
| Health endpoint | **PARTIAL** | `{status, database}` only — no Redis/Celery |
| PII in logs | **PARTIAL / FAIL risk** | OTP logged in DEBUG console delivery; webhook/error logs may include details |
| Runbook | **MISSING** | deployment guide only |

### Env vars per service (table)

| Variable | web | worker | beat | frontend |
|----------|-----|--------|------|----------|
| `DJANGO_SETTINGS_MODULE` | prod | prod | prod | — |
| `DJANGO_SECRET_KEY` | Y | Y | Y | — |
| `DATABASE_URL` | Y | Y | Y | — |
| `REDIS_URL` / `CELERY_BROKER_URL` | Y | Y | Y | — |
| `CORS_*` / `CSRF_*` / `FRONTEND_URL` | Y | Y* | Y* | — |
| `RAZORPAY_*` (+ webhook secret) | Y | Y (receipts/notify) | — | `NEXT_PUBLIC_RAZORPAY_KEY_ID` |
| `WHATSAPP_*` / email | Y | Y | — | — |
| `AWS_*` / `SENTRY_*` | optional | optional | optional | — |
| `NEXT_PUBLIC_API_URL` | — | — | — | Y |
| `USE_FAKE_*` | **not wired** | **not wired** | — | — |

\*needed if tasks build absolute links.

### Celery beat

- Scheduler: **`django_celery_beat` DatabaseScheduler** (DB-defined schedules, not `CELERY_BEAT_SCHEDULE` in code).
- Compose comments “exactly one instance”; `deploy.replicas: 1` (Compose v3 deploy key often ignored without Swarm).
- **Risk of two beat instances:** **PARTIAL** — operational discipline only; duplicate periodic invoice/late-fee runs possible if scaled.

---

## 9. Code quality signals

| Signal | Count / note |
|--------|----------------|
| TODO/FIXME/HACK in py/ts/tsx | ~0 real TODOs (only “XXX” branch-code / comment examples) |
| `NotImplementedError` | 5 in abstract `PaymentGateway` |
| Bare `except:` | 0 |
| `except Exception` | ~13 |
| Mid-file imports / ruff | 36 ruff errors |

**Important locations:** `fees/gateways.py` (ABC NotImplemented), `fees/services_payments.py` (celery inside txn), `accounts/otp.py` (OTP in idempotency key + DEBUG log), `fees/views.py` (teacher order path), `communications/views.py` / `academics/views.py` (E402 stacks), `frontend/.../dues/page.tsx` (wrong fetch base), duplicate Certificate apps, empty `analytics/models.py`.

### N+1

`apps/attendance/test_performance.py` **PASSED** (`django_assert_max_num_queries(5)` for sessions & leaves). **PASS** for those list endpoints. Fees/content list N+1 **UNVERIFIED**.

### Largest / risky files

| Path | ~KB | Risk |
|------|-----|------|
| `backend/apps/fees/models.py` | 13.3 | money invariants |
| `backend/apps/fees/services.py` | 10.2 | invoicing |
| `backend/apps/communications/webhooks.py` | 9.3 | security |
| `frontend/app/portal/teacher/page.tsx` | 9.2 | attendance UX |
| `backend/apps/attendance/views.py` | 8.9 | authz |
| `backend/config/settings/base.py` | 8.6 | config surface |

---

## 10. Uncertainty

1. **Postgres authenticity of the suite:** full pytest was run on SQLite after Postgres auth failed; some Postgres-only behaviors **UNVERIFIED**.
2. **Redis/Celery:** webhook suite fails without Redis; production behavior with healthy Redis assumed but not run here.
3. **WeasyPrint/PDF** on Linux image **UNVERIFIED**.
4. **npm audit** transitive vs runtime Next bundle exposure.
5. **pip-audit** not run.
6. **Coverage %** not measured.
7. **Leave approval** and **broadcast lifecycle** failures — root cause not fully traced beyond assertion failures.
8. Assumed `can_record_payments=False` default means teachers should not touch fees; product intent may differ — still called out because create-order is reachable.
9. Did not start Docker Desktop (daemon missing) — ops image size/healthcheck runtime **UNVERIFIED**.
10. Secret scan limited to common patterns; no guarantee against exotic leaks.
11. Subagent deep-dives were launched; this report privileges **commands and code read in this session**.
12. `Invoice`/`Payment` UUID guessing resistance assumed from 404 scoping; no timing/oracle study.
13. PowerShell empty-env interaction with django-environ + `.env` file is subtle — documented both ways.

---

## 11. Verdict

### Area status table

| Area | Status | Biggest risk |
|------|--------|--------------|
| Public site | **WEAK / MISSING** | Almost no marketing IA; home is placeholder-ish |
| Accounts | **PARTIAL** | OTP plaintext in message idempotency key; DEBUG OTP logs |
| Academics | **PARTIAL** | Dual Certificate models; URL prefix inconsistency |
| Attendance | **PARTIAL** | `bulk_mark` role hole; `test_leave_approval` failing; list scoping otherwise solid |
| Fees | **PARTIAL** | Teacher can create payment orders; Celery coupled into webhook txn; no refund/reconcile |
| Communications | **PARTIAL** | Local-only Phase 4 commits; broadcast test fail; settings gaps |
| Certificates | **FAIL** integrity | Two models/APIs; public student names |
| Content | **PARTIAL** | API exists; no FE pages |
| Analytics | **MISSING** | Empty app |
| Admin UI | **WEAK** | Django admin + “Coming Soon” portal |
| Guardian/student UI | **PARTIAL** | Dues page wrong API base URL |
| Teacher UI | **PARTIAL** | Works for attendance; fee order hole |
| Infrastructure | **PARTIAL** | CI OK for main; no backups; beat scaling risk; Docker down locally |

### Top 10 problems (severity order)

1. **`bulk_mark` has no STAFF/ADMIN role gate** — any user who can `get_object()` a scoped session (including guardian/student) may POST attendance (`attendance/views.py:57-67`). *Fix: require STAFF/ADMIN (or teacher of batch) before mark.*
2. **Teacher can create Razorpay orders for batch students** — `fees/views.py` `create_order` uses `scope_students` without `can_record_payments`. *Fix: require admin/guardian (or staff flag) before order creation.*
3. **Webhook capture calls Celery `.delay()` inside `transaction.atomic()`** — Redis blip → 500 + rollback. *Fix: `transaction.on_commit(lambda: generate_receipt_task.delay(...))`.*
4. **OTP stored in plaintext in `Message.idempotency_key`** — `accounts/otp.py`. *Fix: key on user+purpose+time bucket, never OTP.*
5. **Fake payment/comms flags not in settings / env** — production cannot reliably force fakes off/on. *Fix: declare bool env settings; refuse boot if fake flags true in production.*
6. **Duplicate Certificate models/APIs** — academics vs certificates apps. *Fix: single source of truth; deprecate one path.*
7. **Student dues FE calls `/api/v1/...` on the Next host** — `portal/student/dues/page.tsx`. *Fix: use shared `api` client + CSRF + credentials.*
8. **Soft-delete is advisory only + financial hard-delete** — `SoftDeleteModel` does not override `delete()`; Invoice unique ignores `is_deleted`; Payment/Receipt hard-delete + student CASCADE. *Fix: override delete, protect financial rows, OneToOne receipt.*
9. **Phase 4 implementation only on local branch** — 7 commits ahead of `origin/main`. *Fix: push/PR before machine loss.*
10. **Refund + reconciliation + fee statement missing** — money ops incomplete. *Fix: implement admin refund + nightly reconcile + statement PDF.*

### Next three steps

1. **Push/PR `phase-4-communications` and fix CI-blocking lint + the 3 failing tests** (0.5–1 day) — otherwise Phase 4 stays unshared and red.
2. **Close attendance `bulk_mark` + payment order authz + webhook `on_commit` + OTP idempotency key** (0.5–1 day) — highest security/money impact.
3. **Repair dues client + remove demo session hard-code + decide Certificate/public-site MVP** (1–3 days) — makes guardian payments and trust surfaces real.

### Questions for you before next phase

1. Should **teachers ever** initiate fee payments, or only guardians/admin/`can_record_payments` staff?
2. Is **Meta Cloud API** or **Twilio WhatsApp** the production provider? (example env and code disagree.)
3. Which Certificate model is canonical for verification UX?
4. Confirm Railway topology: will you run **beat** as its own service, and who owns DB backups?
5. Target go-live: public marketing site now, or portal-only first?
6. Can you start **Docker Desktop** (or provide working Postgres/Redis credentials) so the next audit run uses the real CI database stack?
7. Should production **hard-refuse** boot when `USE_FAKE_*` is true or Razorpay/WhatsApp secrets are empty?
8. Should guardians/students be able to mark attendance via `bulk_mark`, or is that teacher-only?

---

## Addendum — parallel deep-dive findings (post-draft)

Incorporated from code review by [Audit data models](3b47433a-fe0c-4789-8ad0-9a755e58354e), [Audit API permissions](d487c877-434d-4f63-a3f6-33c8b3730207), [Audit payments messaging](c1f5b89c-12b4-4305-9632-b123bf28cba3), and [Audit frontend routes](118a6f3c-80cc-48a5-aabf-7f9c3a6db909). Labels apply only where re-checked in-repo.

| Finding | Label | Evidence |
|---------|-------|----------|
| `bulk_mark` missing STAFF/ADMIN gate | **FAIL** | `attendance/views.py:57-67` — only 48h window check |
| `confirm_order` has no payment/student ownership check | **PARTIAL** | Signature-only; does not mark paid (still OK for money) but any authed user can probe |
| Custom `IsAdmin`/`IsStaff`/… unused; views use `IsAdminUser` (`is_staff`) | **PARTIAL** | `accounts/permissions.py` vs academics/comms issue/broadcast |
| `SoftDeleteModel` does not override `.delete()` | **FAIL** risk | `common/models.py` — admin/CASCADE still hard-deletes |
| Invoice unique ignores `is_deleted` | **PARTIAL** | Soft-deleted row can block re-issue of same period |
| No `CheckConstraint` anywhere; no unique active fee assignment | **MISSING** | `StudentFeeAssignment` unconstrained |
| Payment event idempotency check outside `atomic`/`select_for_update` | **PARTIAL** | Race until DB unique; no `IntegrityError` handling |
| Order amount client-trusted when `invoice_ids` omitted | **PARTIAL** | `services_payments.py:16-20` |
| `GuardianProfile.whatsapp_opt_in` unused in `notify()` | **PARTIAL** | Field exists; prefs/suppression used instead |
| `django-anymail` not in `INSTALLED_APPS` | **PARTIAL** | SES bounce handlers may never wire in production |
| Student next-session hard-coded `demo-session-id` | **FAIL** | `frontend/app/portal/student/page.tsx:30` |
| `<Toaster />` never mounted | **FAIL** | sonner toasts on prefs/broadcasts/certs likely invisible |
| GUARDIAN portal routes to `/` | **MISSING** | No guardian UI; dues page unlinked from student nav |
| Create Broadcast button has no handler | **PARTIAL** | Admin broadcasts UI incomplete |
| Public enquiries/contact lack dedicated throttle | **PARTIAL** | Comment in views; default anon throttle only |

---

*End of report. No product fixes applied.*
