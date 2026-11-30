# Railway checklist (demo / staging)

Root directory for **all** backend services: `backend/` (Dockerfile + `railway.toml`).

Use **one Docker image**, three services. Beat must stay at **1 replica**.

| Service | Root | Start command | Replicas | Notes |
| --- | --- | --- | --- | --- |
| **Web** | `backend/` | `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 3 --timeout 120` (from `railway.toml`) | 1+ | `releaseCommand`: `python manage.py migrate --noinput`. Health: `GET /health/` (DB + Redis). |
| **Worker** | `backend/` | `celery -A config worker --loglevel=info` | 1+ | Same image/env as web. |
| **Beat** | `backend/` | `celery -A config beat --loglevel=info --scheduler django_celery_beat.schedulers:DatabaseScheduler` | **exactly 1** | Do not scale. Money tasks also take Redis locks (`common.locks` / `apps.fees.test_locks`). |

## Settings

```text
DJANGO_SETTINGS_MODULE=config.settings.staging
```

Required secrets: `DJANGO_SECRET_KEY`, `IP_HASH_KEY`, `DATABASE_URL`, `REDIS_URL`, `FRONTEND_URL`, `CSRF_TRUSTED_ORIGINS` (Vercel origin).  
Demo fakes: `USE_FAKE_PAYMENT_GATEWAY=true`, `USE_FAKE_COMMUNICATIONS=true`.  
Media: set AWS/R2 vars — **local `/app/media` is lost on every redeploy**.

## After first web deploy

```bash
# one-shot on web service shell
python manage.py seed_demo
```

Then deploy Vercel with `BACKEND_URL`, `NEXT_PUBLIC_API_SAME_ORIGIN=true`, `NEXT_PUBLIC_DEMO_MODE=true`.

## Smoke

```bash
python scripts/verify_demo_auth_proxy.py --frontend-url https://YOUR.vercel.app
python scripts/post_deploy_smoke.py --frontend-url https://YOUR.vercel.app --backend-url https://YOUR.up.railway.app --via-proxy
```
