# Pre-demo checklist

Run this the morning of (or night before) the school-owner phone demo. Check every box.

---

## 1. Data

- [ ] Staging API healthy: `GET https://<railway>/health/` → `status: ok` (DB + Redis)
- [ ] Reseed demo data:

```bash
# on Railway web shell or local against staging DB
python manage.py reset_demo
# or: python manage.py seed_demo
```

- [ ] Confirm counts feel right (2 branches, dues with balance, gallery has a public photo)
- [ ] Clear demo outbox once before practice: Admin → **Demo outbox** → Clear (or `DELETE /api/v1/demo/outbox/`)

## 2. Frontend

- [ ] Vercel deployment is the latest `demo-ready` (or agreed commit)
- [ ] `NEXT_PUBLIC_DEMO_MODE=true` — yellow **DEMO ENVIRONMENT** banner shows on phone
- [ ] `NEXT_PUBLIC_API_SAME_ORIGIN=true` and `BACKEND_URL` point at Railway
- [ ] Public home, gallery, admissions, `/demo` load on phone browser

## 3. Logins on phone (mobile data **and** Wi‑Fi)

For each role: `/login` → username + password → correct portal dashboard.

| Role | Username / password | OK on data | OK on Wi‑Fi |
|------|---------------------|------------|-------------|
| Admin | `demo_admin` / `demo-admin` → `/portal/admin` | [ ] | [ ] |
| Teacher | `demo_teacher` / `demo-teacher` | [ ] | [ ] |
| Guardian | `demo_guard0` / `demo-guardian` | [ ] | [ ] |
| Student | `demo_student` / `demo-student` | [ ] | [ ] |

- [ ] Guardian sees **two** children
- [ ] Simulate payment on dues succeeds; receipt appears
- [ ] Teacher can open a session roster

## 4. Smoke scripts (laptop)

```bash
python scripts/verify_demo_auth_proxy.py --frontend-url https://YOUR.vercel.app
python scripts/post_deploy_smoke.py --frontend-url https://YOUR.vercel.app --backend-url https://YOUR.up.railway.app --via-proxy
```

- [ ] Proxy auth script PASS  
- [ ] Post-deploy smoke PASS  

## 5. Ops / backups

- [ ] Know how to roll back Vercel one click
- [ ] Postgres backup path known (Railway snapshot or `docs` backup runbook) — even for demo, confirm you can restore if reseed fails
- [ ] Beat service replicas = **1**
- [ ] Worker running (receipts / notify tasks)

## 6. Script & materials

- [ ] `docs/DEMO_SCRIPT.md` open on laptop
- [ ] `docs/DEMO_FAQ.md` skimmed
- [ ] Honest “simulated vs real” line rehearsed
- [ ] Django admin login ready for enquiries / offline payment if needed

## 7. Day-of kit

- [ ] Phone charged; hotspot backup
- [ ] Credentials card / DEMO_SCRIPT open on laptop
- [ ] Quiet 20-minute slot booked with her

**If any critical box fails, reschedule — do not demo a half-broken stack.**
