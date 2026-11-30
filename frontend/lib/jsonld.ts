import type { Branch, Event } from "@/lib/public-api";
import { SITE_NAME, SITE_TAGLINE, siteUrl } from "@/lib/site";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["EducationalOrganization", "DanceSchool"],
    name: SITE_NAME,
    alternateName: "పేరిన్ దేవి నాట్యాలయం",
    description: SITE_TAGLINE,
    url: siteUrl("/"),
    areaServed: "IN",
    sameAs: [] as string[],
  };
}

export function branchJsonLd(branch: Branch) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `${SITE_NAME} — ${branch.name}`,
    parentOrganization: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: siteUrl("/"),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.address,
    },
    telephone: branch.phone,
    email: branch.email || undefined,
    url: siteUrl(`/branches/${branch.slug}`),
    hasMap: branch.map_url || undefined,
  };
}

export function eventJsonLd(event: Event) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.description,
    startDate: event.start_date,
    endDate: event.end_date || undefined,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    image: event.image ? [event.image] : undefined,
    location: event.location
      ? {
          "@type": "Place",
          name: event.location,
          address: event.location,
        }
      : undefined,
    organizer: {
      "@type": "EducationalOrganization",
      name: SITE_NAME,
      url: siteUrl("/"),
    },
    url: siteUrl(`/events/${event.slug}`),
  };
}
