import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraftBanner } from "@/components/public/LegalDraftBanner";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects and uses personal data from guardians and students.`,
  path: "/privacy",
});

const BODY = `
This Privacy Policy describes how ${SITE_NAME} (“we”, “us”) handles personal data in connection with our website, student/guardian portal, admissions enquiries, and class communications. It is drafted with India’s Digital Personal Data Protection Act, 2023 (DPDP Act) in mind. It is not legal advice.

## Who we are
${SITE_NAME} is a Kuchipudi classical dance school. For privacy requests, use the contact details on our Contact page or write to the school office using the phone or email published for your branch.

## What data we collect
Depending on how you use our services, we may process:
- Identity and contact details for guardians and adult students (name, phone, email, address where provided).
- Child / student details needed to run classes (name, date of birth or age band where collected, branch, course/batch, attendance, leave requests, certificates).
- Enquiry and contact-form messages (including course interest and preferred demo times).
- Portal account data tied to phone-based login (OTP authentication).
- Communication preferences (WhatsApp / email opt-in and opt-out, suppression lists).
- Fee and invoice records (amounts in paise, payment status, receipts). We do not store full card numbers; online payments are processed by Razorpay.
- Technical logs needed for security and reliability (for example IP address used for rate-limiting public forms, and essential cookies such as CSRF/session for the portal).

We do not knowingly use children’s data for advertising.

## How we use data
We use personal data to: respond to enquiries; enrol and teach students; mark attendance; issue invoices and receipts; send operational messages you have opted into (class reminders, fee notices, school updates); verify certificates; improve safety and prevent abuse; and meet legal or accounting duties.

## WhatsApp and email
Operational messages may be sent by WhatsApp (Meta Cloud API) and/or email (for example Amazon SES). Guardians can manage notification preferences in the portal where available, and can ask us to stop non-essential messages. Transactional messages closely related to an enrolment or payment may still be necessary to provide the service.

## Payments
Online fee payments use Razorpay Checkout. Card and UPI credentials are entered on Razorpay’s systems. We store payment references, amounts, and status needed for invoices and receipts — not full card PAN/CVV data.

## Sharing
We share data only with processors who help us operate the school (hosting, email, WhatsApp, payment gateway) under appropriate arrangements, or when required by law. We do not sell personal data.

## Retention
We keep enrolment, attendance, certificate, and fee records for as long as needed for teaching, safeguarding, accounting, and legal retention, then delete or anonymise them when no longer required. Enquiry messages that do not lead to enrolment are kept for a limited administrative period.

## Your rights (DPDP)
Subject to applicable law, you may request access, correction, or erasure of personal data we hold, withdraw consent for optional communications, and raise a grievance with us. Parents or guardians typically exercise rights on behalf of children. Contact us via the Contact page; we will respond within a reasonable time.

## Security
We use access controls, encrypted transport (HTTPS), and operational practices appropriate to a school platform. No method of transmission is perfectly secure.

## Changes
We may update this policy; the “last updated” note below will change when a reviewed version is published.

Last updated: draft — not yet reviewed by counsel.
`;

export default function PrivacyPage() {
  return (
    <main>
      <LegalDraftBanner />
      <PageHero
        title="Privacy Policy"
        lead="How we handle personal data for guardians, students, and website visitors."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Privacy" },
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Prose content={BODY} />
        <p className="mt-10 text-sm text-pdn-ink-muted">
          Questions?{" "}
          <Link href="/contact" className="text-pdn-vermilion hover:underline">
            Contact the school
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
