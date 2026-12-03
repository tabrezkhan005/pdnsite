# Demo FAQ — honest answers

Short answers you can give the school owner during or after the walkthrough.

---

### What is simulated?

- **Payments:** No real card/UPI capture. **Simulate payment (demo)** runs the same server webhook path (allocate + receipt) with a fake gateway. Razorpay test keys are optional later.
- **WhatsApp / SMS / email delivery:** Fake clients. Messages appear in **Admin → Demo outbox**, not on Meta or SES.
- **Portal login:** Username + password (real session auth). OTP APIs still exist for optional phone flows; staging outbox can show OTPs if used.
- **People and photos:** Fictional names, reserved test phones (`+91990000…`), generated placeholder images — not her students.

### What is real?

- Public site structure, consent checkboxes, gallery publish rules, attendance, invoices, certificates, audit-oriented money handling, staging security settings (HTTPS cookies, no fake flags under production settings).

---

### What does she need for production?

See `docs/ACCOUNTS_AND_PAPERWORK.md`. In short:

- Business KYC for **Razorpay** (or chosen gateway)
- **Meta** Business / WhatsApp Cloud API approval + templates
- **Email domain** (SES or similar) she controls
- Legal review of privacy/terms/consent text
- Real guardian consents before publishing children’s images/names

### Recurring costs (order of magnitude — verify current vendor pricing)

| Item | Typical pattern |
|------|-----------------|
| Railway (API + worker + beat + Postgres + Redis) | Monthly hosting; scales with traffic |
| Vercel (frontend) | Hobby/Pro plan; bandwidth |
| Object storage (R2/S3) | Cheap per GB storage + egress |
| Razorpay | Per-transaction fees |
| WhatsApp Cloud API | Conversation / template pricing |
| Email (SES etc.) | Per thousand messages |
| Domain + DNS | Annual |

We do **not** quote a fixed INR total here — costs depend on student count and message volume. Offer to build a spreadsheet after she shares approx. guardians and messages/month.

### Timeline (illustrative)

| Phase | Rough duration |
|-------|----------------|
| Demo you are in now | Done |
| Her accounts + KYC + content/consents | Often 2–6+ weeks (Meta/Razorpay gated) |
| Production config, domain, soft launch | Days to a couple of weeks after accounts |
| Parallel run / training | 1–2 weeks recommended |

### Privacy of children’s data

- Public APIs omit unnecessary student PII; certificate verify hides names by default.
- Gallery/events/testimonials with minors stay **unpublished** until consent is recorded.
- OTP codes must never appear in production message logs or `Message.variables`.
- Staging demo data is fictional; production must use real consents and retention policies.

### Who owns what?

| Asset | Owner |
|-------|--------|
| School brand, photos, course copy, student/guardian data | **The school** |
| Application source code | Per your commercial agreement (license / work-for-hire — confirm in writing) |
| Hosting accounts (Railway, Vercel, R2, Razorpay, Meta) | Prefer **school-owned** accounts; agency access via invite |
| Domain | School |

### Can we go live on this demo URL?

No. Demo uses staging settings, fake providers, and fictional data. Production uses `config.settings.production`, real secrets, and no demo outbox / simulate-pay routes.

### What if WhatsApp templates are not approved yet?

Transactional email can still send via `notify()`. WhatsApp stays suppressed until templates are approved (already designed for draft templates).

### Will teachers see fee data?

By default **no**. Only staff flagged to record **offline** payments see limited fee tools. Online checkout is guardians/students/admins.
