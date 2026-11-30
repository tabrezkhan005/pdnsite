# Demo readiness report (STAGE 8)

**Branch:** `demo-ready`  
**Date:** 2026-11-30  
**Verified locally:** staging settings in Docker (`seed_demo` + `post_deploy_smoke.py --api-only` → **PASS**)

This is the handoff for deploying the **school-owner phone demo** (Railway + Vercel). It is **not** production.

---

## 1. What works

| Area | Status |
|------|--------|
| Staging settings (`config.settings.staging`) | Fakes allowed; secrets required; `DEMO_FEATURES_ENABLED` |
| Production safeguards | Still reject fakes / empty secrets (tested) |
| Demo seed / reset | `seed_demo` / `reset_demo`; fictional data; OTP phones for all roles |
| Demo outbox + OTP visibility | Staging admin only |
| Simulate payment → webhook path + receipt | Staging only; smoke confirmed **CAPTURED + 1 receipt** |
| Public site sync | Consent forms, demo booking, gallery rules, faculty bio on detail |
| Health | `/health/` checks DB + Redis |
| Money task locks | Redis locks + tests; beat must stay 1 replica |
| Same-origin FE wiring | Next rewrites + `BACKEND_URL`; build fails if API down |
| CI | `demo-*` branches; ruff, schema drift, pip-audit, npm audit, Playwright |
| Docs | Script, FAQ, pre-demo checklist, paperwork, Railway checklist |

**Local staging verification (this session):**

```text
DJANGO_SETTINGS_MODULE=config.settings.staging
SECURE_SSL_REDIRECT=0 SESSION_COOKIE_SECURE=0 CSRF_COOKIE_SECURE=0   # local HTTP only
python manage.py migrate && python manage.py seed_demo
python scripts/post_deploy_smoke.py --backend-url http://127.0.0.1:8001 \
  --frontend-url http://127.0.0.1:8001 --api-only
→ post_deploy_smoke: PASS
```

Full proxy smoke (`verify_demo_auth_proxy.py` + smoke `--via-proxy`) needs a running Next app with rewrites — run after Vercel/local `next start`.

---

## 2. What is simulated

- Razorpay money movement (FakeGateway / Simulate payment)
- WhatsApp / SES delivery (fake clients → Demo outbox)
- OTP transport (code in outbox, not SMS)
- People, phones (`+91990000xxxx`), placeholder images

---

## 3. Known issues / gaps

| Gap | Severity | Notes |
|-----|----------|-------|
| Next **admin portal is thin** | Medium | Deep student/batch/offline payment UX still **Django admin** |
| Portal `/login` is **OTP-only** | Low | Password/email works for API smoke + Django admin; walkthrough uses OTP phones |
| Guardian has **no schedule page** | Low | Attendance + dues + receipts; join link is on **student** portal |
| Student **Join** often closed in demo | Low | Offline batches / outside 10‑minute window — explain in script |
| **On-demand ISR** revalidate API | Low | Time-based `revalidate=60` only |
| **R2/S3 not provisioned** by repo | High for deploy | Without object storage, media is lost on Railway redeploy |
| **Railway / Vercel not created** in this chat | Blocker for phone demo | You must create projects (steps below) |
| Proxy auth smoke not run vs live Vercel | Medium | Run after first FE deploy |
| Staging throttle defaults were harsh | Fixed | Staging now relaxes login/OTP/enquiry rates for demos |
| Staging without AWS lacked `STORAGES['default']` | Fixed | Falls back to filesystem |

---

## 4. Secrets & accounts you must create

### Railway

1. Project + **Postgres** + **Redis** plugins  
2. Three services from `backend/` image: **web**, **worker**, **beat** (replicas **1**)  
3. Env (minimum):

| Variable | Example / note |
|----------|----------------|
| `DJANGO_SETTINGS_MODULE` | `config.settings.staging` |
| `DJANGO_SECRET_KEY` | ≥32 chars, unique |
| `IP_HASH_KEY` | ≥32 chars, ≠ secret key |
| `DATABASE_URL` | from Postgres plugin |
| `REDIS_URL` / `CELERY_BROKER_URL` | from Redis plugin |
| `FRONTEND_URL` | `https://<vercel-app>.vercel.app` |
| `CSRF_TRUSTED_ORIGINS` | same Vercel origin |
| `DJANGO_ALLOWED_HOSTS` | Railway hostname(s) |
| `USE_FAKE_PAYMENT_GATEWAY` | `true` |
| `USE_FAKE_COMMUNICATIONS` | `true` |
| AWS/R2 suite | **Required** for durable media |

Do **not** set `PDN_SKIP_STAGING_CHECKS` on the running service.

### Cloudflare R2 (or S3)

- Bucket + API token  
- Public/media hostname → also `NEXT_PUBLIC_MEDIA_HOSTNAME` / `AWS_S3_CUSTOM_DOMAIN`  
- Set `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME`

### Vercel

- Project root: `frontend/`  
- Env:

| Variable | Value |
|----------|--------|
| `BACKEND_URL` | `https://<railway-web>` (no `/api` suffix or with — both handled) |
| `NEXT_PUBLIC_API_SAME_ORIGIN` | `true` |
| `NEXT_PUBLIC_API_URL` | `/api` |
| `NEXT_PUBLIC_SITE_URL` | Vercel URL |
| `NEXT_PUBLIC_DEMO_MODE` | `true` |
| `NEXT_PUBLIC_MEDIA_HOSTNAME` | R2/CDN host |

Omit `SKIP_API_BUILD_CHECK` on Vercel (build must see Railway). Deploy **API first**, then frontend.

### Optional

- Custom domain (can wait)  
- Sentry DSN  
- Razorpay **test** keys (only if leaving FakeGateway)

---

## 5. Ordered deployment steps (you run by hand)

1. Create Railway project; add Postgres + Redis.  
2. Create R2/S3 bucket; note public host + keys.  
3. Create Railway **web** service: root `backend/`, Dockerfile, env from §4; confirm `railway.toml` release migrate.  
4. Deploy web; open `https://<railway>/health/` → `database` + `redis` connected.  
5. Create **worker**: same image/env; start `celery -A config worker --loglevel=info`.  
6. Create **beat**: same image/env; start `celery -A config beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler`; **replicas = 1**.  
7. Railway shell on web: `python manage.py seed_demo`  
8. Create Vercel project (`frontend/`); set env; deploy.  
9. Confirm yellow demo banner; public home; `/login`.  
10. Smoke:

```bash
python scripts/verify_demo_auth_proxy.py --frontend-url https://YOUR.vercel.app
python scripts/post_deploy_smoke.py --frontend-url https://YOUR.vercel.app \
  --backend-url https://YOUR.up.railway.app --via-proxy
```

11. Walk `docs/PRE_DEMO_CHECKLIST.md`, then `docs/DEMO_SCRIPT.md`.

**Rollback:** Vercel instant rollback; Railway redeploy previous image; `reset_demo` if data corrupted.

---

## 6. Unresolved decisions

| # | Topic | Current default | Still open? |
|---|--------|-----------------|-------------|
| D1 | Staging module name | `config.settings.staging` | Closed |
| D2 | Same-origin Next rewrite | Chosen for demo | Closed for demo; sibling domains for prod later |
| D3 | Hostnames | Railway + Vercel defaults | Optional custom domain |
| D4 | Object storage | Cloudflare R2 | **You must create bucket** |
| D5 | Payments | FakeGateway + simulate | Optional Razorpay test later |
| D6 | Communications | Fakes + outbox | Closed for demo |
| D7 | FE host | Vercel only | Closed |
| D8 | OTP visibility | Staging outbox | Closed |
| D9 | Build vs API | Fail build if API down | Closed |
| D10 | Beat replicas | 1 + Redis locks | Closed |
| — | Commercial license / who owns code | School data vs app IP | **Confirm in writing** |
| — | Soft-launch date | — | **Her calendar** |
| — | Who receives enquiry alerts | `DEMO_BOOKING_ALERT_EMAIL` | **Name a mailbox** |

---

## 7. Backend / frontend gaps (backlog after demo)

1. Richer Next admin: students, batches, offline payment UI  
2. Guardian schedule / upcoming classes view  
3. Password login option on `/login` for staff (optional)  
4. On-demand revalidation webhook from Django → Vercel  
5. Dedicated Railway `railway.worker.toml` / beat service templates (today: docs only)  
6. Playwright job against live staging API (CI currently mocks/skips API)  
7. Production cutover checklist (disable demo routes, real secrets, consent migration)

---

## 8. Quick reference — demo OTP phones

| Role | Phone |
|------|-------|
| Admin | `+919900000000` |
| Teacher | `+919900001000` |
| Guardian | `+919900000001` |
| Student | `+919900009001` |

Codes: Admin → **Demo outbox** after Send OTP.

---

## 9. Verdict

**Code on `demo-ready` is ready for you to deploy the demo** once Railway, Vercel, and R2 exist and smoke passes against those URLs.  
**Not ready** for production or for a phone demo until those accounts are live and `PRE_DEMO_CHECKLIST` is green.
