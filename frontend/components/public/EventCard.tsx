import Image from "next/image";
import Link from "next/link";
import type { Event } from "@/lib/public-api";
import { formatEventDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export function EventCard({ event, className }: { event: Event; className?: string }) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-sm border border-pdn-border bg-pdn-paper transition-colors hover:border-pdn-gold",
        className,
      )}
    >
      <Link href={`/events/${event.slug}`} className="flex h-full flex-col outline-offset-[-2px]">
        <div className="relative aspect-[16/10] bg-pdn-sandal">
          {event.image ? (
            <Image
              src={event.image}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <time dateTime={event.start_date} className="text-xs font-medium uppercase tracking-wide text-pdn-vermilion">
            {formatEventDate(event.start_date)}
          </time>
          <h3 className="mt-2 text-xl text-pdn-ink group-hover:text-pdn-vermilion">{event.title}</h3>
          {event.location ? (
            <p className="mt-2 text-sm text-pdn-ink-muted">{event.location}</p>
          ) : null}
          <p className="mt-3 line-clamp-3 text-sm text-pdn-ink-muted">{event.description}</p>
        </div>
        <span className="sr-only">View event details</span>
      </Link>
    </article>
  );
}
