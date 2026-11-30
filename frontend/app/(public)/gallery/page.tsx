import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/public/EmptyState";
import { ErrorState } from "@/components/public/ErrorState";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { PageHero } from "@/components/public/PageHero";
import { PublicButton } from "@/components/public/PublicButton";
import {
  getEvents,
  getGalleryCategories,
  getGalleryPage,
  safeList,
  safePaginated,
} from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Gallery",
  description: "Photographs from classes, stages, and celebrations at Perin Devi Natyalayam.",
  path: "/gallery",
});

type Props = {
  searchParams: Promise<{ category?: string; event?: string; page?: string }>;
};

function galleryHref(opts: { category?: string; event?: string; page?: number }) {
  const params = new URLSearchParams();
  if (opts.category) params.set("category", opts.category);
  if (opts.event) params.set("event", opts.event);
  if (opts.page && opts.page > 1) params.set("page", String(opts.page));
  const qs = params.toString();
  return qs ? `/gallery?${qs}` : "/gallery";
}

export default async function GalleryPage({ searchParams }: Props) {
  const sp = await searchParams;
  const category = (sp.category || "").trim();
  const event = (sp.event || "").trim();
  const pageNum = Math.max(1, Number.parseInt(sp.page || "1", 10) || 1);

  const [categories, events, gallery] = await Promise.all([
    safeList(getGalleryCategories),
    safeList(getEvents),
    safePaginated(() => getGalleryPage({ category, event, page: pageNum })),
  ]);

  const items = gallery.data.results;
  const hasNext = Boolean(gallery.data.next);
  const hasPrev = Boolean(gallery.data.previous) || pageNum > 1;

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
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
          <Link
            href={galleryHref({ event: event || undefined })}
            className={cn(
              "min-h-11 rounded-sm border px-4 py-2 text-sm",
              !category
                ? "border-pdn-vermilion bg-pdn-vermilion text-white"
                : "border-pdn-border bg-pdn-paper text-pdn-ink hover:border-pdn-gold",
            )}
            role="tab"
            aria-selected={!category}
          >
            All
          </Link>
          {categories.data.map((cat) => (
            <Link
              key={cat.id}
              href={galleryHref({ category: cat.slug, event: event || undefined })}
              className={cn(
                "min-h-11 rounded-sm border px-4 py-2 text-sm",
                category === cat.slug
                  ? "border-pdn-vermilion bg-pdn-vermilion text-white"
                  : "border-pdn-border bg-pdn-paper text-pdn-ink hover:border-pdn-gold",
              )}
              role="tab"
              aria-selected={category === cat.slug}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {events.data.length > 0 ? (
          <div className="mb-8">
            <label htmlFor="gallery-event" className="block text-sm font-medium text-pdn-ink">
              Filter by event
            </label>
            <form className="mt-2 flex flex-wrap gap-3" method="get">
              {category ? <input type="hidden" name="category" value={category} /> : null}
              <select
                id="gallery-event"
                name="event"
                defaultValue={event}
                className="min-h-11 min-w-[12rem] rounded-sm border border-pdn-border bg-pdn-paper px-3 text-sm text-pdn-ink"
              >
                <option value="">All events</option>
                {events.data.map((ev) => (
                  <option key={ev.id} value={ev.slug}>
                    {ev.title}
                  </option>
                ))}
              </select>
              <PublicButton type="submit" variant="secondary">
                Apply
              </PublicButton>
              {event ? (
                <PublicButton href={galleryHref({ category: category || undefined })} variant="secondary">
                  Clear event
                </PublicButton>
              ) : null}
            </form>
          </div>
        ) : null}

        {gallery.error ? <ErrorState className="mb-10" /> : null}
        {!gallery.error && items.length === 0 ? (
          <EmptyState
            title="No photographs match"
            description="Try another category or event, or check back after new images are published."
          />
        ) : null}
        {items.length > 0 ? <GalleryGrid items={items} /> : null}

        {(hasPrev || hasNext) && !gallery.error ? (
          <nav className="mt-10 flex flex-wrap justify-between gap-3" aria-label="Gallery pagination">
            {hasPrev ? (
              <PublicButton
                href={galleryHref({
                  category: category || undefined,
                  event: event || undefined,
                  page: pageNum - 1,
                })}
                variant="secondary"
              >
                Previous
              </PublicButton>
            ) : (
              <span />
            )}
            <p className="self-center text-sm text-pdn-ink-muted">Page {pageNum}</p>
            {hasNext ? (
              <PublicButton
                href={galleryHref({
                  category: category || undefined,
                  event: event || undefined,
                  page: pageNum + 1,
                })}
                variant="secondary"
              >
                Load more
              </PublicButton>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </div>
    </main>
  );
}
