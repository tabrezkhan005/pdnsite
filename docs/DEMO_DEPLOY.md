# Demo deploy plan (STAGE 0 — awaiting approval)

**Branch:** `demo-ready` (from `public-site-backend` @ `665944a`)  
**Goal:** School-owner phone demo — Railway backend (web + worker + beat + Postgres + Redis) + Vercel frontend, with **simulated** payments and messages.  
**Not production.** Production safeguards stay intact and tested.

This document is the plan only. No staging settings, rewrites, or deploy scripts until you approve and say **continue**.

---

## 1. How demo (staging) differs from production

| Concern | Demo / staging | Production |
| --- | --- | --- |
| Settings module | Proposed `config.settings.staging` (STAGE 4) | `config.settings.production` |
| `USE_FAKE_PAYMENT_GATEWAY` | **Allowed true** (or Razorpay **test** keys) | Must be **false**; boot fails otherwise |
| `USE_FAKE_COMMUNICATIONS` | **Allowed true** | Must be **false**; boot fails otherwise |
| Provider secrets (Razorpay live, Meta, SES) | Not required when fakes on; placeholders forbidden in prod validator only for production module | Required, non-empty |
| `IP_HASH_KEY` / `DJANGO_SECRET_KEY` | Required, real secrets (≥32), never placeholders | Same |
| Demo banner / outbox / OTP viewer / simulate-pay | Exist **only** under staging settings | Must not exist (URL + settings tests) |
| Seed / reset | `seed_demo` / `reset_demo` refuse production | N/A |
| Audience | Owner + you; fictional data | Real families; real consents |
| Hosting | Railway API + Vercel site | Same pattern or custom domains |

**Invariant:** Pointing `DJANGO_SETTINGS_MODULE=config.settings.production` at the same codebase with fakes on or empty secrets must still raise `ImproperlyConfigured`. Staging is an explicit opt-in module, not “production with flags flipped.”

---

## 2. Cookie and CSRF design

### Preferred for demo: same-origin proxy (Next.js rewrites)

**Shape:**

- Browser talks only to `https://<vercel-host>/…`.
- Next.js rewrite: `/api/:path*` → `https://<railway-api-host>/api/:path*` (backend URL from **server-only** env, e.g. `BACKEND_URL` or `API_ORIGIN`, **not** a public secret).
- Client axios `baseURL` = `/api` (relative) when `NEXT_PUBLIC_API_SAME_ORIGIN=true` (or when `NEXT_PUBLIC_API_URL` is empty/`/api`).

**Why this is safest for a phone demo:**

- Session + CSRF cookies are **first-party** on the Vercel host (`SameSite=Lax`, `Secure`).
- No cross-site credentialed CORS dance on mobile Safari.
- Django `CORS_ALLOWED_ORIGINS` can be empty/minimal; `CSRF_TRUSTED_ORIGINS` must include the Vercel origin(s).
- `SESSION_COOKIE_DOMAIN` / `CSRF_COOKIE_DOMAIN` stay **unset** (host-only cookies).

**Caveats to implement carefully (STAGE 6):**

- Rewrites proxy browser calls; **server components / ISR** on Vercel still need a direct `BACKEND_URL` (or `INTERNAL_API_URL`) to reach Railway at build/revalidate time — rewrites do not apply to Node fetch from the Vercel runtime the same way as browser navigation unless we also point the server client at the rewrite path on the deployment URL.
- Proposed split:
  - **Browser:** relative `/api` → rewrite → Railway.
  - **SSR/ISR/build:** `BACKEND_URL=https://<railway>/api` (server-only).
- Webhooks (Razorpay/Meta/SES) hit Railway **directly** (never via Vercel rewrite).

### Alternative: sibling subdomains (production-ready cookie sharing)

- e.g. `www.example.com` (Vercel) + `api.example.com` (Railway).
- Set `SESSION_COOKIE_DOMAIN=.example.com`, `CSRF_COOKIE_DOMAIN=.example.com`, `CORS_ALLOW_CREDENTIALS`, explicit `CORS_ALLOWED_ORIGINS` / `CSRF_TRUSTED_ORIGINS`.
- Frontend `NEXT_PUBLIC_API_URL=https://api.example.com/api`.

**When to switch:** real custom domain + production go-live, or if rewrite latency/debugging becomes painful. Demo should stay on the proxy unless you decide otherwise below (D2).

---

## 3. Environment variables

**Legend:** 🔒 secret (never in git / never `NEXT_PUBLIC_*`) · 📢 public (safe in browser) · ⚙ config (not secret but not for browsers)

### Railway — shared by web, worker, beat

| Variable | Web | Worker | Beat | Kind | Demo notes |
| --- | --- | --- | --- | --- | --- |
| `DJANGO_SETTINGS_MODULE` | ✓ | ✓ | ✓ | ⚙ | `config.settings.staging` |
| `DJANGO_SECRET_KEY` | ✓ | ✓ | ✓ | 🔒 | ≥32, unique |
| `IP_HASH_KEY` | ✓ | ✓ | ✓ | 🔒 | ≥32, ≠ secret key |
| `DJANGO_DEBUG` | ✓ | ✓ | ✓ | ⚙ | `False` even in demo |
| `DJANGO_ALLOWED_HOSTS` | ✓ | ✓ | ✓ | ⚙ | Railway hostname(s) |
| `DATABASE_URL` | ✓ | ✓ | ✓ | 🔒 | Postgres plugin |
| `REDIS_URL` | ✓ | ✓ | ✓ | 🔒 | Redis plugin |
| `CELERY_BROKER_URL` | ✓ | ✓ | ✓ | 🔒 | Usually = Redis |
| `FRONTEND_URL` | ✓ | ✓ | ✓ | ⚙ | Vercel origin |
| `CSRF_TRUSTED_ORIGINS` | ✓ | | | ⚙ | `https://<vercel>` |
| `CORS_ALLOWED_ORIGINS` | ✓ | | | ⚙ | Empty or Vercel origin if any direct browser→API |
| `USE_FAKE_PAYMENT_GATEWAY` | ✓ | ✓ | ✓ | ⚙ | `true` unless Razorpay test (D5) |
| `USE_FAKE_COMMUNICATIONS` | ✓ | ✓ | ✓ | ⚙ | `true` for demo |
| `AWS_ACCESS_KEY_ID` | ✓ | ✓ | ✓ | 🔒 | Media bucket |
| `AWS_SECRET_ACCESS_KEY` | ✓ | ✓ | ✓ | 🔒 | |
| `AWS_STORAGE_BUCKET_NAME` | ✓ | ✓ | ✓ | ⚙ | |
| `AWS_S3_ENDPOINT_URL` | ✓ | ✓ | ✓ | ⚙ | R2/S3 endpoint |
| `AWS_S3_REGION_NAME` | ✓ | ✓ | ✓ | ⚙ | |
| `AWS_S3_CUSTOM_DOMAIN` | ✓ | ✓ | ✓ | ⚙ | Public media host for Next `remotePatterns` |
| `DEFAULT_FROM_EMAIL` | ✓ | ✓ | ✓ | ⚙ | Can be noreply@demo |
| `SCHOOL_NAME` | ✓ | | | ⚙ | Optional |
| `DEMO_BOOKING_ALERT_EMAIL` | ✓ | ✓ | | ⚙ | Admin alert recipient |
| `PUBLIC_CONSENT_TEXT_VERSION` | ✓ | | | ⚙ | Match FE constants |
| `PUBLIC_PRIVACY_POLICY_VERSION` | ✓ | | | ⚙ | Match FE constants |
| `SENTRY_DSN` | optional | optional | optional | 🔒 | Off for demo OK |
| Razorpay / WhatsApp / SES live secrets | | | | 🔒 | **Omit** when fakes on; staging validator must not require them |
| `RAZORPAY_*` test keys | optional | optional | optional | 🔒 | Only if D5 = test mode |
| `PDN_SKIP_PRODUCTION_CHECKS` | never | never | never | — | Build-only escape hatch; do not set on running demo |

### Vercel — frontend

| Variable | Kind | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 📢 | Canonical Vercel URL |
| `NEXT_PUBLIC_DEMO_MODE` | 📢 | `true` → demo banner |
| `NEXT_PUBLIC_API_SAME_ORIGIN` | 📢 | `true` → browser uses `/api` |
| `BACKEND_URL` or `API_ORIGIN` | ⚙/🔒 | Server-only Railway origin for SSR/ISR/build (no trailing slash issues documented in STAGE 6) |
| `NEXT_PUBLIC_API_URL` | 📢 | Prefer unset or `/api` under same-origin mode |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | 📢 | Optional; fictional/demo number or omit |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | 📢 | Only if Razorpay test checkout; else omit |
| `NEXT_PUBLIC_MEDIA_HOSTNAME` | 📢 | Optional helper for documenting image host |

**Do not** put `DJANGO_SECRET_KEY`, `IP_HASH_KEY`, DB/Redis URLs, or provider secrets in Vercel `NEXT_PUBLIC_*`.

---

## 4. Vercel build, ISR, and API downtime

**Today:** Public pages use `revalidate = 60` and `unstable_cache` (~60s). `generateStaticParams` / metadata call the API via `NEXT_PUBLIC_API_URL` (axios). `safeOne` tolerates 404s but **network failures can fail the build** or produce empty pages depending on the page.

**Demo plan (STAGE 6):**

1. Build/SSR uses server-only `BACKEND_URL` pointing at Railway.
2. If API is unreachable at build time → **fail the build** with a clear message (never silently publish empty course/gallery shells). Document retry: deploy API first, then redeploy frontend.
3. ISR continues at 60s (or on-demand revalidate later). Content edits in Django admin appear without a full Vercel redeploy once the API is healthy.
4. Soft-fail only for optional CMS pages that already have fallbacks (`about` / `achievements`) — keep current safe drafts; still log errors.

---

## 5. Media storage for demo

Railway disks are **ephemeral**. Local `MEDIA_ROOT` is lost on every redeploy.

**Required for demo:** S3-compatible object storage (Cloudflare R2 or AWS S3) via existing `django-storages` + env vars already wired in production settings. Staging will enable the same `STORAGES["default"]` when `AWS_ACCESS_KEY_ID` is set.

- EXIF/GPS strip and size limits still apply on upload.
- Next.js `images.remotePatterns` must include the bucket/CDN host (`AWS_S3_CUSTOM_DOMAIN` or provider hostname).
- Seed/demo images: generated placeholders only (STAGE 5), uploaded into the bucket when seeding against staging.

---

## 6. Deploy order and rollback

### First-time order (you run by hand)

1. Create Railway project: Postgres + Redis plugins.
2. Create R2/S3 bucket + API token; note public/media domain.
3. Deploy **Backend web** (`backend/` Dockerfile, `railway.toml` start command); set staging env; run migrations (pre-deploy or release command).
4. Deploy **Celery worker** (same image; `celery -A config worker --loglevel=info`).
5. Deploy **Celery beat** (same image; **replicas = 1**; DatabaseScheduler start command from `docs/DEPLOYMENT.md`).
6. Confirm `GET https://<railway>/health/` (DB + Redis).
7. Run `seed_demo` once against staging (STAGE 5).
8. Create Vercel project from `frontend/`; set env; enable rewrite to Railway.
9. Deploy frontend; confirm banner, public pages, login, enquiry with consent.
10. Run smoke script (STAGE 6) against both URLs.

### Rollback notes

- **Frontend:** Vercel instant rollback to previous deployment.
- **Backend:** Redeploy previous Railway image/commit; DB migrations that are additive are safe to leave; do **not** reverse consent/money migrations on a shared DB without a backup.
- **Data:** Prefer `reset_demo` over manual deletes; keep a Postgres snapshot before first seed if experimenting.
- **Fakes:** If someone accidentally sets production module with fakes, boot fails — leave it that way.

**This STAGE 0 commits no deploy; you push/merge/deploy yourself.**

---

## 7. Decisions you must make

| # | Topic | Safest default if you say nothing |
| --- | --- | --- |
| **D1** | Staging settings module name | `config.settings.staging` selected via `DJANGO_SETTINGS_MODULE` |
| **D2** | Browser↔API topology | **Same-origin Next rewrite** for demo; sibling subdomains deferred to production |
| **D3** | Demo hostnames | Railway default `*.up.railway.app` + Vercel `*.vercel.app` (no custom domain yet) |
| **D4** | Object storage | **Cloudflare R2** (S3 API) with public media domain for Next images |
| **D5** | Payments in demo | **FakeGateway + staging-only “Simulate payment”** that hits the real webhook processing path; Razorpay test keys optional later |
| **D6** | Communications in demo | Fakes on; demo **outbox** for admins; no Meta/SES required |
| **D7** | Frontend host | **Vercel only** for demo (`frontend/railway.toml` unused for this effort) |
| **D8** | OTP visibility | Admin-only demo outbox / helper under staging; impossible under production (tests) |
| **D9** | Build vs API | Fail Vercel build if API unreachable (no silent empty public site) |
| **D10** | Beat replicas | Always **1**; keep existing Redis locks on money tasks |
| **D11** | Faculty detail `bio` | **DONE in STAGE 3:** retrieve-only `bio` via `FacultyDetailSerializer`; list stays without `bio`. |
| **D12** | Empty `display_name` | Show **“A parent”** (never other name fields). |
| **D13** | `monthly_fee` in UI | Ignored; display `fee_overview` only. |

Reply with any overrides, then say **continue** for STAGE 1 (backend verification).

---

## STAGE 1–4 notes

- STAGE 1 verification **PASS** — `docs/BACKEND_VERIFICATION.md`.
- STAGE 2 plan — `docs/FRONTEND_SYNC_PLAN.md`.
- STAGE 3: D11–D13 applied. Frontend `images.dangerouslyAllowLocalIP` is **true** for local Docker media (`127.0.0.1:8000`). On Vercel/production with a public CDN/R2 host, set it back to **false** (default) and rely on `remotePatterns` for the storage domain only.
- STAGE 4: `config.settings.staging` (fakes allowed; requires `SECRET_KEY`, `IP_HASH_KEY`, `DATABASE_URL`, `REDIS_URL`); `DEMO_FEATURES_ENABLED` mounts `/api/v1/demo/outbox/` and `/api/v1/demo/simulate-payment/`; production keeps fakes + demo URLs off; frontend `NEXT_PUBLIC_DEMO_MODE=true` shows the demo banner, simulate-pay button, and admin demo outbox.
- STAGE 5: `seed_demo` / `reset_demo` (staging or local DEBUG only; refuse production). Idempotent fictional dataset + credentials in `docs/DEMO_SCRIPT.md`.
- STAGE 6: Railway `releaseCommand` migrate + `docs/RAILWAY_CHECKLIST.md`; Next `/api` rewrites + `BACKEND_URL`; build fails if API down (`frontend/scripts/check-api.mjs`); smoke + proxy auth scripts under `scripts/`; CI includes `demo-*`.
- STAGE 7: `docs/DEMO_SCRIPT.md` (15–20 min phone walkthrough), `DEMO_FAQ.md`, `PRE_DEMO_CHECKLIST.md`, `ACCOUNTS_AND_PAPERWORK.md`.
- STAGE 8: Local staging Docker smoke **PASS** (API-only); staging SSL/cookie env overrides + filesystem media fallback + relaxed demo throttles; smoke `--api-only`. Handoff: **`docs/DEMO_READINESS.md`**.

---

## STAGE 0 status

Plan written. **No application code or settings modules changed.** Awaiting approval of D1–D10.
