import type { Metadata } from "next";
import { EmptyState } from "@/components/public/EmptyState";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { ACHIEVEMENTS_FALLBACK } from "@/content/fallbacks";
import { getPage, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Achievements & press",
  description:
    "Awards, festival appearances, and press notes from Perin Devi Natyalayam.",
  path: "/achievements",
});

export default async function AchievementsPage() {
  const { data: page, error } = await safeOne(() => getPage("achievements"));

  return (
    <main>
      <PageHero
        title={page?.title || ACHIEVEMENTS_FALLBACK.title}
        lead={page ? undefined : ACHIEVEMENTS_FALLBACK.lead}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Achievements" },
        ]}
      />

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        {error ? <ErrorState className="mb-10" /> : null}
        {page?.content ? (
          <Prose content={page.content} />
        ) : (
          <EmptyState
            title="No achievements published yet"
            description={ACHIEVEMENTS_FALLBACK.body}
            actionHref="/contact"
            actionLabel="Contact us"
          />
        )}
      </div>
    </main>
  );
}
