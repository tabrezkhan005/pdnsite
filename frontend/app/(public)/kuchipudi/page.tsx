import type { Metadata } from "next";
import { EnquireCta } from "@/components/public/EnquireCta";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { KUCHIPUDI_COPY } from "@/content/fallbacks";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "Kuchipudi",
  description:
    "What Kuchipudi is, and how Perin Devi Natyalayam teaches this South Indian classical dance with care and lineage.",
  path: "/kuchipudi",
});

export default function KuchipudiPage() {
  return (
    <main>
      <PageHero
        title={KUCHIPUDI_COPY.title}
        telugu={KUCHIPUDI_COPY.telugu}
        lead={KUCHIPUDI_COPY.lead}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Kuchipudi" },
        ]}
      />

      <div className="mx-auto max-w-3xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
        {KUCHIPUDI_COPY.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-2xl text-pdn-ink md:text-3xl">{section.heading}</h2>
            <Prose content={section.body} className="mt-4" />
          </section>
        ))}
      </div>

      <EnquireCta title="Curious to try a class?" />
    </main>
  );
}
