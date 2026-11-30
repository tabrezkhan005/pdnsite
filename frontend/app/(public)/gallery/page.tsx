import type { Metadata } from "next";
import { EmptyState } from "@/components/public/EmptyState";
import { ErrorState } from "@/components/public/ErrorState";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { PageHero } from "@/components/public/PageHero";
import { getGallery, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Gallery",
  description: "Photographs from classes, stages, and celebrations at Perin Devi Natyalayam.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const { data: items, error } = await safeList(getGallery);

  return (
    <main>
      <PageHero
        title="Gallery"
        lead="Moments from the classroom and the stage."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Gallery" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="mb-8 max-w-3xl text-sm text-pdn-ink-muted">
          Only published photographs from the API are shown. Category and event filters, and an
          explicit guardian-consent flag, are not available on the current gallery model — we will
          add UI filters when those fields exist. Until then, unpublished items never appear.
        </p>

        {error ? <ErrorState className="mb-10" /> : null}
        {!error && items.length === 0 ? (
          <EmptyState
            title="Gallery is empty"
            description="Photographs will appear here once they are published in the admin."
          />
        ) : null}
        {items.length > 0 ? <GalleryGrid items={items} /> : null}
      </div>
    </main>
  );
}
