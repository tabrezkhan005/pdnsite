import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraftBanner } from "@/components/public/LegalDraftBanner";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Refund & Cancellation Policy",
  description: `How fee refunds and invoice cancellations work at ${SITE_NAME}.`,
  path: "/refund",
});

const BODY = `
This Refund & Cancellation Policy explains how ${SITE_NAME} handles fee invoices, payments, and refunds. It is aligned with our fee system design (Razorpay as payment processor; webhook as source of truth for online captures). It is a draft for legal and school-owner review.

## How fees work
- After enrolment, the school issues invoices (for example monthly fees) with amounts stored in paise.
- Guardians may pay online via Razorpay Checkout or through school-approved offline methods recorded by authorised staff.
- A payment is treated as successful for invoice allocation when Razorpay confirms capture (webhook) or when an authorised offline payment is recorded.
- Receipts are generated after a successful capture/allocation.

## Invoice cancellation
An invoice may be cancelled by the school if it was issued in error and no payment has been applied. Once a payment is allocated, cancellation follows the refund / credit-note process below rather than simply deleting the invoice.

## Refunds (current system behaviour)
- Refunds of online payments are initiated by school administrators through our platform, which calls the Razorpay Refund API.
- There is no self-service “request refund” button for guardians in the current product.
- When a refund is processed, Razorpay notifies us; we record the refund and adjust invoice balances via credit-note style adjustments where allocations are reversed.
- Partial refunds may be possible technically; whether they are offered is a school policy decision (see open decisions below).
- Card/UPI settlement timing follows Razorpay and the customer’s bank; the school does not control bank posting delays.

## What this draft does not yet fix as school policy
Until the school owner decides, treat the following as open:

1. **Cooling-off / demo fees** — Whether demo classes are free, prepaid, or adjustable against the first invoice.
2. **Notice period** — How many days’ notice is required to pause or end enrolment, and whether the current month’s invoice remains payable.
3. **Pro-rata refunds** — Whether unused class days in a paid period are refundable, credited forward, or non-refundable.
4. **Refund timeline SLA** — Target number of business days after admin approval for Razorpay refund initiation (the platform supports admin-initiated refunds; the SLA is operational).
5. **Non-refundable items** — Costume, exam, or performance fees if any are charged separately.
6. **Chargebacks** — How the school responds if a guardian disputes a Razorpay payment with their bank.

## How to request a refund
Contact the school office or use the Contact page with your student name, invoice/receipt number, and reason. An authorised administrator will review and, if approved, process the refund in the fee system.

## Offline payments
Cash/UPI collected offline and recorded by staff follow the same invoice allocation rules. Refunds of offline payments are handled administratively by the school (not via Razorpay) and should be documented with a receipt or credit note.

Last updated: draft — not yet reviewed by counsel. Technical behaviour referenced from docs/PAYMENTS.md (admin-initiated Razorpay refunds; webhook-driven capture).
`;

export default function RefundPage() {
  return (
    <main>
      <LegalDraftBanner />
      <PageHero
        title="Refund & Cancellation Policy"
        lead="How invoices, payments, and refunds are handled."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Refunds" },
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Prose content={BODY} />
        <p className="mt-10 text-sm text-pdn-ink-muted">
          Need help with a payment?{" "}
          <Link href="/contact" className="text-pdn-vermilion hover:underline">
            Contact us
          </Link>{" "}
          or use the guardian portal dues page after login.
        </p>
      </div>
    </main>
  );
}
