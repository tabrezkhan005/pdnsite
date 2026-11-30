# Deployment Guide (Railway)

This repository is configured as a monorepo for seamless deployment on [Railway](https://railway.app/).

**Runtime:** Backend image and Railway nixPkgs use **Python 3.12**. Frontend uses **Node 20** (`engines.node` and `nodejs_20` in `frontend/railway.toml`).

## Services Architecture

| Service | Root / image | Role |
| --- | --- | --- |
| PostgreSQL | Railway plugin | Primary database |
| Redis | Railway plugin | Cache + Celery broker |
| Backend API | `/backend` Dockerfile | Django/Gunicorn |
| Celery worker | `/backend` | Async tasks |
| Celery beat | `/backend` (**exactly one replica**) | Periodic money + heartbeat tasks |
| Frontend | `/frontend` | Next.js |

## Environment variables

### Backend / worker / beat (process env only in production)

Production settings **do not load** `backend/.env`. Inject variables on the service. `USE_FAKE_PAYMENT_GATEWAY` and `USE_FAKE_COMMUNICATIONS` must be `false`; empty required secrets refuse boot (`ImproperlyConfigured`).

| Variable | Backend API | Worker | Beat | Notes |
| --- | --- | --- | --- | --- |
| `DJANGO_SETTINGS_MODULE` | `config.settings.production` | same | same | Required |
| `DJANGO_SECRET_KEY` | ✓ | ✓ | ✓ | ≥32 chars, not a placeholder |
| `DJANGO_ALLOWED_HOSTS` | ✓ | ✓ | ✓ | Comma-separated |
| `DATABASE_URL` | ✓ | ✓ | ✓ | `${{Postgres.DATABASE_URL}}` |
| `REDIS_URL` | ✓ | ✓ | ✓ | `${{Redis.REDIS_URL}}` |
| `CELERY_BROKER_URL` | ✓ | ✓ | ✓ | Usually same as Redis |
| `CELERY_RESULT_BACKEND` | ✓ | ✓ | ✓ | Optional; defaults to Redis |
| `CORS_ALLOWED_ORIGINS` | ✓ | | | Frontend origin(s) |
| `CSRF_TRUSTED_ORIGINS` | ✓ | | | Frontend + API origins |
| `FRONTEND_URL` | ✓ | ✓ | ✓ | Public site URL |
| `SCHOOL_NAME` | optional | | | Default Perin Devi Natyalayam |
| `CERTIFICATE_PUBLIC_SHOW_STUDENT_NAME` | optional | | | Default `False` |
| `USE_FAKE_PAYMENT_GATEWAY` | **false** | **false** | **false** | Boot fails if true |
| `USE_FAKE_COMMUNICATIONS` | **false** | **false** | **false** | Boot fails if true |
| `RAZORPAY_KEY_ID` | ✓ | ✓ | ✓ | Required |
| `RAZORPAY_KEY_SECRET` | ✓ | ✓ | ✓ | Required |
| `RAZORPAY_WEBHOOK_SECRET` | ✓ | ✓ | ✓ | Empty → webhook returns 503 |
| `WHATSAPP_TOKEN` | ✓ | ✓ | ✓ | Meta Cloud API |
| `WHATSAPP_PHONE_NUMBER_ID` | ✓ | ✓ | ✓ | |
| `WHATSAPP_BUSINESS_ACCOUNT_ID` | recommended | ✓ | ✓ | |
| `WHATSAPP_APP_SECRET` | ✓ | ✓ | ✓ | Empty → WA webhook 503 |
| `WHATSAPP_VERIFY_TOKEN` | ✓ | ✓ | ✓ | Empty → WA verify 503 |
| `WHATSAPP_API_VERSION` | optional | | | Default `v21.0` |
| `EMAIL_BACKEND` | ✓ | ✓ | ✓ | Default Anymail SES |
| `DEFAULT_FROM_EMAIL` | ✓ | ✓ | ✓ | |
| `ANYMAIL_WEBHOOK_SECRET` | recommended | | | Anymail HTTP webhook auth |
| `AWS_ACCESS_KEY_ID` | ✓ if S3 | ✓ | ✓ | Also used by SES client region |
| `AWS_SECRET_ACCESS_KEY` | ✓ if S3 | ✓ | ✓ | |
| `AWS_STORAGE_BUCKET_NAME` | ✓ if S3 | ✓ | ✓ | |
| `AWS_S3_ENDPOINT_URL` | optional | | | S3-compatible endpoints |
| `AWS_S3_REGION_NAME` | ✓ | ✓ | ✓ | Default `ap-south-1` |
| `AWS_S3_CUSTOM_DOMAIN` | optional | | | CDN |
| `SENTRY_DSN` | optional | optional | optional | |
| `SESSION_COOKIE_DOMAIN` | optional | | | Shared subdomain |
| `CSRF_COOKIE_DOMAIN` | optional | | | Shared subdomain |
| `PDN_SKIP_PRODUCTION_CHECKS` | never in prod | | | Build/collectstatic only |
| `DJANGO_READ_DOTENV` | never in prod | | | Force/deny `.env` load |

### Frontend

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | ✓ | e.g. `https://api.example.com/api` or `/api` under same-origin rewrite (see `docs/DEMO_DEPLOY.md`) |
| `NEXT_PUBLIC_SITE_URL` | ✓ in prod | Canonical site origin for sitemap, robots, Open Graph (e.g. `https://www.example.com`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | optional | Digits with country code; enables floating WhatsApp FAB + footer chat link |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | ✓ for checkout | Publishable key only |
| `NEXT_PUBLIC_DEMO_MODE` | demo only | `true` shows the demo banner (STAGE 4); omit in production |
| `BACKEND_URL` / `API_ORIGIN` | demo/prod SSR | Server-only Railway origin for ISR/build when browser uses same-origin `/api` |

Copy `frontend/.env.example` to `frontend/.env.local` for local development. Do not put server secrets in `NEXT_PUBLIC_*` values.

## Webhook URLs

| Provider | Path | Secret |
| --- | --- | --- |
| Razorpay | `POST /api/v1/payments/razorpay/webhook/` | `RAZORPAY_WEBHOOK_SECRET` |
| Meta WhatsApp | `GET/POST /api/v1/communications/whatsapp/webhook/` (alias `/api/communications/...`) | `WHATSAPP_VERIFY_TOKEN` / `WHATSAPP_APP_SECRET` |
| Anymail Amazon SES | `POST /api/v1/communications/anymail/amazon_ses/` (alias `/api/communications/...`) | `ANYMAIL_WEBHOOK_SECRET` (see anymail docs) |

## Deploy steps (summary)

1. Provision Postgres + Redis.
2. Deploy Backend API (`/backend`) with production env table above. Migrations run via Railway `releaseCommand` (`python manage.py migrate --noinput`).
3. Deploy Celery worker — start: `celery -A config worker --loglevel=info`.
4. Deploy Celery beat as its **own** Railway service with **replicas = 1** — start: `celery -A config beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler`. Do not scale beat horizontally; money tasks also use Redis locks as a safeguard (see `docs/RUNBOOK.md`).
5. Deploy Frontend (`/frontend`) with `NEXT_PUBLIC_*` vars. For same-origin demo proxy see `docs/DEMO_DEPLOY.md` / `docs/RAILWAY_CHECKLIST.md`.
6. Point load balancer liveness at `GET /health/` (DB + Redis). Optionally gate workers on `GET /health/celery/` (worker heartbeat).

## Media storage

Railway containers are **ephemeral**. Files written under `MEDIA_ROOT` (`/app/media`) are **lost on every redeploy**. Configure S3-compatible storage (Cloudflare R2 or AWS S3) via `AWS_*` env vars (`django-storages`). EXIF/GPS stripping still runs on upload (`common/media.py`).

## django-environ / `.env` policy

- **Local:** `config.settings.local` may load `backend/.env` when present.
- **Production:** `config.settings.production` never loads `.env` unless `DJANGO_READ_DOTENV=1` (do not set). Platform process env is authoritative.
- See `config/settings/env_utils.py` and `docs/ARCHITECTURE.md`.

## CI/CD

Split workflows with path filters on `main`, `phase-*`, `hardening*`, `public-site` (FE), and `demo-*`:

| Workflow | Paths | Checks |
| --- | --- | --- |
| `.github/workflows/backend.yml` | `backend/**` | ruff, OpenAPI validate / schema drift, `pip-audit` on `requirements/base.txt`, pytest |
| `.github/workflows/frontend.yml` | `frontend/**` | eslint, `tsc --noEmit`, `npm audit --omit=dev --audit-level=high`, build, Playwright |
| `.github/workflows/nightly-backup.yml` | manual | `pg_dump` → S3 (requires `BACKUP_*` secrets; schedule commented until enabled) |
