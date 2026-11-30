import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { JsonLd } from "@/components/public/JsonLd";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { formatEventDateTime } from "@/lib/format";
import { eventJsonLd } from "@/lib/jsonld";
import { getEvent, getEvents, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const events = await getEvents();
    return events.map((event) => ({ slug: event.slug }));
  } catch (err) {
    if (process.env.SKIP_API_BUILD_CHECK === "1") return [];
    throw new Error(
      `Build aborted: cannot load events from the API for static params. ${err}`,
    );
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: event } = await safeOne(() => getEvent(slug));
  if (!event) {
    return buildMetadata({
      title: "Event",
      description: "Event details at Perin Devi Natyalayam.",
      path: `/events/${slug}`,
    });
  }
  return buildMetadata({
    title: event.title,
    description: event.description.slice(0, 160),
    path: `/events/${slug}`,
    image: event.image,
  });
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const { data: event, error } = await safeOne(() => getEvent(slug));

  if (!error && !event) notFound();

  if (error || !event) {
    return (
      <main>
        <PageHero
          title="Event"
          breadcrumbs={[
            { href: "/", label: "Home" },
            { href: "/events", label: "Events" },
            { label: "Unavailable" },
          ]}
        />
        <div className="mx-auto max-w-3xl px-4 py-14">
          <ErrorState retryHref="/events" />
        </div>
      </main>
    );
  }

  return (
    <main>
      <JsonLd data={eventJsonLd(event)} />
      <PageHero
        title={event.title}
        imageSrc={event.image && (event.alt_text || "").trim() ? event.image : undefined}
        imageAlt={(event.alt_text || "").trim()}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/events", label: "Events" },
          { label: event.title },
        ]}
      >
        <dl className="flex flex-wrap gap-6 text-sm text-pdn-ink-muted">
          <div>
            <dt className="uppercase tracking-wide">When</dt>
            <dd className="mt-1 text-pdn-ink">
              <time dateTime={event.start_date}>{formatEventDateTime(event.start_date)}</time>
              {event.end_date ? (
                <>
                  {" – "}
                  <time dateTime={event.end_date}>{formatEventDateTime(event.end_date)}</time>
                </>
              ) : null}
            </dd>
          </div>
          {event.location ? (
            <div>
              <dt className="uppercase tracking-wide">Venue</dt>
              <dd className="mt-1 text-pdn-ink">{event.location}</dd>
            </div>
          ) : null}
        </dl>
      </PageHero>

      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        {event.image ? (
          <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-sm bg-pdn-sandal">
            <Image
              src={event.image}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
              priority
            />
          </div>
        ) : null}
        <Prose content={event.description} />
        <p className="mt-8 text-sm text-pdn-ink-muted">
          Event photo galleries linked to a specific programme are not available on the API yet
          (events currently carry a single image). Browse the school{" "}
          <a href="/gallery" className="text-pdn-vermilion hover:underline">
            gallery
          </a>{" "}
          for published photographs.
        </p>
      </div>

      <EnquireCta />
    </main>
  );
}
