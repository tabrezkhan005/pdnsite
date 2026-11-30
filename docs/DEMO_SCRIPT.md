# Demo script — credentials (STAGE 5)

Full walkthrough narrative lands in STAGE 7. Until then, use these seeded logins after `python manage.py seed_demo` (staging or local DEBUG).

| Role | How to sign in | Notes |
|------|----------------|-------|
| **Admin** | Email `demo_admin@demo.pdn.test` / password `demo-admin` (username `demo_admin`) | API password login uses **email**. Portal OTP UI still phone-based — use outbox OTPs or Django admin. |
| **Teacher** | `demo_teacher@demo.pdn.test` / `demo-teacher` | Marks attendance |
| **Guardian** | Phone `+919900000001` | Request OTP → read code in Admin → Demo outbox (staging). Two children. |
| **Student** | `demo_student@demo.pdn.test` / `demo-student` | Linked to the guardian’s first child |

**Commands**

```bash
# Staging / local DEBUG only — refuses production
python manage.py seed_demo          # idempotent
python manage.py reset_demo         # wipe demo-tagged rows + reseed
python manage.py reset_demo --wipe-only
```

Phones use the reserved fictional range `+91990000xxxx`. Images are generated placeholders (no real people).
