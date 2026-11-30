import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/public/ContactForm";
import { PageHero } from "@/components/public/PageHero";
import { PublicButton } from "@/components/public/PublicButton";
import { getBranches, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description:
    "Contact Perin Devi Natyalayam — message the school, find branch phones, or chat on WhatsApp.",
  path: "/contact",
});

export default async function ContactPage() {
  const { data: branches } = await safeList(getBranches);
  const wa = whatsappHref();

  return (
    <main>
      <PageHero
        title="Contact"
        lead="We are glad to hear from families, students, and well-wishers."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Contact" },
        ]}
      >
        {wa ? (
          <PublicButton href={wa} external size="lg">
            WhatsApp us
          </PublicButton>
        ) : null}
      </PageHero>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
        <section className="rounded-sm border border-pdn-border bg-pdn-paper p-5 sm:p-6">
          <h2 className="text-2xl text-pdn-ink">Send a message</h2>
          <p className="mt-2 text-sm text-pdn-ink-muted">
            For admissions and demo classes, the{" "}
            <Link href="/admissions#enquiry" className="text-pdn-vermilion hover:underline">
              admissions form
            </Link>{" "}
            is usually faster. Use this form for general questions.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>

        <section>
          <h2 className="text-2xl text-pdn-ink">Branch contacts</h2>
          {branches.length === 0 ? (
            <p className="mt-4 text-pdn-ink-muted">
              Branch phone numbers will appear here once published. You can still use the form or
              WhatsApp.
            </p>
          ) : (
            <ul className="mt-6 space-y-6">
              {branches.map((branch) => (
                <li
                  key={branch.id}
                  className="rounded-sm border border-pdn-border bg-pdn-paper p-5"
                >
                  <h3 className="text-lg text-pdn-ink">
                    <Link
                      href={`/branches/${branch.slug}`}
                      className="hover:text-pdn-vermilion hover:underline"
                    >
                      {branch.name}
                    </Link>
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm text-pdn-ink-muted">
                    {branch.address}
                  </p>
                  <p className="mt-3 text-sm">
                    <a
                      href={`tel:${branch.phone}`}
                      className="font-medium text-pdn-vermilion hover:underline"
                    >
                      {branch.phone}
                    </a>
                  </p>
                  {branch.email ? (
                    <p className="mt-1 text-sm">
                      <a
                        href={`mailto:${branch.email}`}
                        className="text-pdn-vermilion hover:underline"
                      >
                        {branch.email}
                      </a>
                    </p>
                  ) : null}
                  {branch.map_url ? (
                    <p className="mt-3 text-sm">
                      <a
                        href={branch.map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pdn-ink-muted underline-offset-2 hover:text-pdn-vermilion hover:underline"
                      >
                        Open map
                      </a>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
