import type { Metadata } from "next";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { ABOUT_FALLBACK } from "@/content/fallbacks";
import { getPage, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "The story, philosophy, and teaching lineage of Perin Devi Natyalayam — a Kuchipudi classical dance school.",
  path: "/about",
});

export default async function AboutPage() {
  const { data: page, error } = await safeOne(() => getPage("about"));

  return (
    <main>
      <PageHero
        title={page?.title || ABOUT_FALLBACK.title}
        lead={page ? undefined : ABOUT_FALLBACK.lead}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "About" },
        ]}
      />

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        {error ? (
          <ErrorState
            className="mb-10"
            description="We could not reach the content service. Showing our standard introduction instead."
          />
        ) : null}

        {page?.content ? (
          <Prose content={page.content} />
        ) : (
          <div className="space-y-12">
            {ABOUT_FALLBACK.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-2xl text-pdn-ink md:text-3xl">{section.heading}</h2>
                <Prose content={section.body} className="mt-4" />
              </section>
            ))}
          </div>
        )}
      </div>

      <EnquireCta />
    </main>
  );
}
