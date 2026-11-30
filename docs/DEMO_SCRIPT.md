# Demo script — ~15–20 minutes (phone)

Walk the school owner through the **staging demo** on her phone (mobile data first, then Wi‑Fi if needed). Keep Django admin open on your laptop only when you need the demo outbox or enquiry list.

**Before you start:** `docs/PRE_DEMO_CHECKLIST.md` must be green. Yellow **DEMO ENVIRONMENT** banner must be visible.

---

## Credentials (after `seed_demo`)

Portal login is **phone + OTP** (no password on `/login`).

| Role | Phone | How to get OTP |
|------|-------|----------------|
| Admin | `+919900000000` | Send OTP → **Admin → Demo outbox** |
| Teacher | `+919900001000` | Same |
| Guardian (two children) | `+919900000001` | Same |
| Student | `+919900009001` | Same |

Password/email logins still work for **API smoke scripts** and **Django admin** (`demo_admin` / `demo-admin`). Prefer OTP for the live walkthrough so she sees the real guardian flow.

**OTP ritual (every role):** open `/login` → enter phone → **Send OTP** → on laptop open `/portal/admin/demo-outbox` (already logged in as admin) → read the 6-digit **OTP** row → enter on phone → **Verify**.

---

## What is real vs simulated

| Real in this demo | Simulated |
|-------------------|-----------|
| Public site, forms, consent gates, gallery publish rules | Razorpay checkout / bank money |
| Attendance, enrollments, invoices, allocations | WhatsApp / SMS / SES delivery (fake clients → **Demo outbox**) |
| Certificate PDF + public verify | Live Meta/WhatsApp templates |
| CSRF/session through same-origin `/api` proxy | Live production secrets / school’s own accounts |

Say aloud once: *“Nothing here charges a card or texts a real parent. The yellow banner means that.”*

---

## Minute-by-minute walkthrough

### 0:00–2:00 — Public site on her phone

1. Open the Vercel URL. Point out the **DEMO ENVIRONMENT** banner.
2. Scroll home: courses, branches, faculty with bios, testimonials (**“A parent”** display names — no child full names).
3. Open **Gallery**. Say: *“Only photos with recorded guardian consent (or no minors) appear here.”*
4. Optional: open a course → fee overview text (editorial, not FeePlan).

**Ask:** Does this feel like her school’s public face?

---

### 2:00–5:00 — Enquiry + demo class booking

1. **Admissions** → enquiry form (`/admissions#enquiry`). Fill fictional names; tick consent; submit.
2. **Book a demo** → `/demo`. Pick course/branch, date, time band; consent; submit.
3. On laptop: Django admin → **Admission enquiries** / **Demo bookings** (or show her later under admin ops). Say: *“You get the lead immediately; confirmation messages would go out through the same notify path — today they land in Demo outbox instead of WhatsApp.”*

**Ask:** Who on her team should get enquiry alerts?

---

### 5:00–9:00 — Guardian: kids, attendance, dues, pay, receipt

1. Log out public browsing → `/login` as guardian `+919900000001` (OTP via outbox).
2. Land on `/portal/guardian`. Show **two children** in the switcher — *“One login for siblings.”*
3. **Attendance** → past classes present/absent/late.
4. **Dues** → outstanding invoices (due / overdue / partial exist in seed).
5. Tap **Simulate payment (demo)** (not Razorpay Pay Now). Wait for success toast.
6. **Receipts** → open/download the receipt PDF.

**Say:** *“When Razorpay is live, the Pay button uses the same webhook path this simulate button already exercises — so allocations and receipts stay consistent.”*

**Ask:** Would she want reminders before due date? (Preferences exist under guardian prefs.)

---

### 9:00–11:00 — Student join window (brief)

1. Logout → login as student `+919900009001`.
2. Student dashboard: next session / **Join** (only if within the 10‑minute window and `meeting_url` is set — if not open, say *“Join unlocks shortly before class; demo batches are mostly offline so the button may stay closed — that’s intentional.”*).
3. Point at **Dues** link for the same child.

---

### 11:00–13:00 — Teacher marks attendance (&lt; 1 minute)

1. Logout → teacher `+919900001000`.
2. `/portal/teacher` → pick a **today/upcoming or recent** session → open roster.
3. Mark 2–3 students Present/Absent → save.
4. Stopwatch energy: *“This is the daily job — under a minute once the class list is open.”*

**Ask:** Who marks attendance today — teacher only or front desk?

---

### 13:00–18:00 — Admin ops + certificates + consent

Login admin `+919900000000`.

1. `/portal/admin` — Broadcasts, Certificates, **Demo outbox** (show fake WhatsApp/email/OTP rows; Clear outbox before her next practice if needed).
2. **Broadcasts** → open preview/create UI; *don’t* send a huge live blast; show audience preview. Say messages are simulated.
3. **Certificates** → issue (or open an existing issued one) → copy public **`/verify/{id}`** → open in private browser. Note: student name hidden by default.
4. Mention one **revoked** certificate in seed — verify shows revoked/invalid-safe envelope.
5. **Gallery consent rule:** back to public `/gallery` — confirmed photo visible; unconfirmed draft stays off the public list. Say: *“Staff can upload drafts; public site won’t show minors without consent.”*
6. **Students / batches / dues:** use Django admin for deep lists if the Next admin shell is thin — be honest: *“Day-to-day money and roster edits also live in Django admin until we polish more portal screens.”*
7. **Offline payment:** Django admin → record cash/UPI manual payment against an invoice (or skip if time is short). Say teachers with `can_record_payments` can do offline only — not online Razorpay orders.

---

### 18:00–20:00 — Close and questions

1. Show banner again. *“This is a working demo, not her production data.”*
2. Hand her `docs/DEMO_FAQ.md` themes verbally (cost, WhatsApp KYC, who owns data).
3. Next steps: her accounts/paperwork (`docs/ACCOUNTS_AND_PAPERWORK.md`), then production cutover.

---

## Questions to ask her

1. Who owns the public website content and gallery approvals?
2. Preferred fee reminder channel: WhatsApp, email, or both?
3. Does every branch need its own phone number / WhatsApp sender?
4. Who records offline cash/UPI at the desk?
5. Are certificates printed on paper, digital-only, or both?
6. Timeline pressure: festival season / admission cycle?
7. Any existing Razorpay / Google Workspace / Meta Business Manager already?

---

## Commands (operator laptop)

```bash
python manage.py seed_demo
python manage.py reset_demo          # wipe demo-tagged + reseed
python manage.py reset_demo --wipe-only
```

Phones: fictional range `+91990000xxxx`. Images: generated placeholders only.
