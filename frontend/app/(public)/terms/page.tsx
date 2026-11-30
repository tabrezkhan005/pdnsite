import type { Metadata } from "next";
import Link from "next/link";
import { LegalDraftBanner } from "@/components/public/LegalDraftBanner";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Terms & Conditions",
  description: `Website and enrolment terms for ${SITE_NAME}.`,
  path: "/terms",
});

const BODY = `
These Terms & Conditions (“Terms”) govern use of the ${SITE_NAME} website, public forms, and (where applicable) the student/guardian portal. They are a draft for legal review and do not replace a signed enrolment agreement if the school issues one.

## Acceptance
By using this website or submitting an enquiry, you agree to these Terms and our Privacy Policy. If you do not agree, please do not use the site.

## Services
We offer Kuchipudi classical dance education at our published branches and related digital services (portal login, fee invoices, attendance views, certificates). Class schedules, fees, and faculty assignments may change; the school will communicate material changes through reasonable channels.

## Accounts and OTP login
Portal access uses phone-based one-time passwords. You must keep OTP codes confidential and tell us promptly if you lose access to a registered number. Guardians are responsible for accurate student information they submit.

## Conduct
Students and visitors must treat teachers, staff, and peers with respect. The school may refuse or end enrolment for serious misconduct, unsafe behaviour, or non-payment, subject to applicable law and any written school policies.

## Intellectual property
Website content, curriculum materials, and media published by the school remain our property or that of our licensors. You may not copy or redistribute them for commercial use without permission. Photos of minors are published only when the school has an appropriate basis to do so (for example guardian consent and publication controls in our gallery workflow).

## Fees
Published course fees on the website are indicative. Binding amounts appear on invoices issued after enrolment. Online payments are processed by Razorpay. See our Refund & Cancellation Policy for payment reversals.

## Website disclaimer
Information on this site is for general guidance. We try to keep it accurate but do not warrant that every page is complete or current. Demo class requests and enquiries are not confirmed bookings until the school confirms in writing or by call/message.

## Limitation of liability
To the extent permitted by law, ${SITE_NAME} is not liable for indirect or consequential losses arising from use of the website. Nothing in these Terms excludes liability that cannot be excluded under applicable Indian law.

## Governing law
These Terms are governed by the laws of India. Courts at the school’s primary place of business shall have jurisdiction, subject to mandatory consumer protections.

## Contact
Use the Contact page for notices related to these Terms.

Last updated: draft — not yet reviewed by counsel.
`;

export default function TermsPage() {
  return (
    <main>
      <LegalDraftBanner />
      <PageHero
        title="Terms & Conditions"
        lead="Draft terms for using our website and school services."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Terms" },
        ]}
      />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <Prose content={BODY} />
        <p className="mt-10 text-sm text-pdn-ink-muted">
          Related:{" "}
          <Link href="/privacy" className="text-pdn-vermilion hover:underline">
            Privacy Policy
          </Link>{" "}
          ·{" "}
          <Link href="/refund" className="text-pdn-vermilion hover:underline">
            Refund Policy
          </Link>
        </p>
      </div>
    </main>
  );
}
