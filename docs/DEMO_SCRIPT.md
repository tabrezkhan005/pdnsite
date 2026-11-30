# Demo script — credentials (STAGE 5)

Full walkthrough narrative lands in STAGE 7. Until then, use these seeded logins after `python manage.py seed_demo` (staging or local DEBUG).

| Role | How to sign in | Notes |
|------|----------------|-------|
| **Admin** | Username `demo_admin` / password `demo-admin` | Portal admin + Django admin; open **Demo outbox** for OTPs |
| **Teacher** | Username `demo_teacher` / password `demo-teacher` | Marks attendance |
| **Guardian** | Phone `+919900000001` | Request OTP → read code in Admin → Demo outbox (staging). Two children. |
| **Student** | Username `demo_student` / password `demo-student` | Linked to the guardian’s first child |

**Commands**

```bash
# Staging / local DEBUG only — refuses production
python manage.py seed_demo          # idempotent
python manage.py reset_demo         # wipe demo-tagged rows + reseed
python manage.py reset_demo --wipe-only
```

Phones use the reserved fictional range `+91990000xxxx`. Images are generated placeholders (no real people).
