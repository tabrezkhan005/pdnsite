import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/public/EmptyState";
import { ErrorState } from "@/components/public/ErrorState";
import { EventCard } from "@/components/public/EventCard";
import { PageHero } from "@/components/public/PageHero";
import { getEvents, safeList, type Event } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Events",
  description: "Upcoming and past events at Perin Devi Natyalayam.",
  path: "/events",
});

type Props = { searchParams: Promise<{ when?: string }> };

function splitEvents(events: Event[]) {
  const now = Date.now();
  const upcoming: Event[] = [];
  const past: Event[] = [];
  for (const event of events) {
    const end = event.end_date ? new Date(event.end_date).getTime() : new Date(event.start_date).getTime();
    if (Number.isNaN(end) || end >= now) upcoming.push(event);
    else past.push(event);
  }
  upcoming.sort((a, b) => +new Date(a.start_date) - +new Date(b.start_date));
  past.sort((a, b) => +new Date(b.start_date) - +new Date(a.start_date));
  return { upcoming, past };
}

export default async function EventsPage({ searchParams }: Props) {
  const { when } = await searchParams;
  const showPast = when === "past";
  const { data: events, error } = await safeList(getEvents);
  const { upcoming, past } = splitEvents(events);
  const list = showPast ? past : upcoming;

  return (
    <main>
      <PageHero
        title="Events"
        lead="Arangetrams, festivals, and school gatherings."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Events" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div
          className="mb-10 flex gap-2 border-b border-pdn-border"
          role="tablist"
          aria-label="Event time"
        >
          <Link
            href="/events"
            role="tab"
            aria-selected={!showPast}
            className={cn(
              "min-h-11 px-4 py-2 text-sm font-medium",
              !showPast
                ? "border-b-2 border-pdn-vermilion text-pdn-vermilion"
                : "text-pdn-ink-muted hover:text-pdn-ink",
            )}
          >
            Upcoming
          </Link>
          <Link
            href="/events?when=past"
            role="tab"
            aria-selected={showPast}
            className={cn(
              "min-h-11 px-4 py-2 text-sm font-medium",
              showPast
                ? "border-b-2 border-pdn-vermilion text-pdn-vermilion"
                : "text-pdn-ink-muted hover:text-pdn-ink",
            )}
          >
            Past
          </Link>
        </div>

        {error ? <ErrorState className="mb-10" /> : null}
        {!error && list.length === 0 ? (
          <EmptyState
            title={showPast ? "No past events listed" : "No upcoming events"}
            description={
              showPast
                ? "Past programmes will appear here after they are published."
                : "Check back soon, or follow us via enquiry for announcements."
            }
            actionHref="/admissions#enquiry"
            actionLabel="Enquire"
          />
        ) : null}
        {list.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </main>
  );
}
