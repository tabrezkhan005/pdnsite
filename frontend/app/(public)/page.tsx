import Link from "next/link";
import { BranchCard } from "@/components/public/BranchCard";
import { CourseCard } from "@/components/public/CourseCard";
import { EnquireCta } from "@/components/public/EnquireCta";
import { EventCard } from "@/components/public/EventCard";
import { FacultyCard } from "@/components/public/FacultyCard";
import { GalleryGrid } from "@/components/public/GalleryGrid";
import { HomeHero } from "@/components/public/HomeHero";
import { PublicButton } from "@/components/public/PublicButton";
import { SectionHeading } from "@/components/public/SectionHeading";
import { TestimonialCard } from "@/components/public/TestimonialCard";
import type { Metadata } from "next";
import {
  getBranches,
  getCourses,
  getEvents,
  getFacultyList,
  getGallery,
  getTestimonials,
  safeList,
  type Event,
} from "@/lib/public-api";
import { SITE_NAME, siteUrl } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: {
    absolute: `${SITE_NAME} | Kuchipudi Classical Dance School`,
  },
  description:
    "Learn Kuchipudi at Perin Devi Natyalayam — classical dance with lineage, care, and joy for every age.",
  alternates: { canonical: siteUrl("/") },
  openGraph: {
    title: `${SITE_NAME} | Kuchipudi Classical Dance School`,
    description:
      "Learn Kuchipudi at Perin Devi Natyalayam — classical dance with lineage, care, and joy for every age.",
    url: siteUrl("/"),
    siteName: SITE_NAME,
    type: "website",
  },
};

const WHY_POINTS = [
  {
    title: "Rooted in parampara",
    body: "Adavus, abhinaya, and repertoire taught with respect for the Kuchipudi tradition — never rushed for show.",
  },
  {
    title: "Patient, levelled classes",
    body: "Children and adults progress at the right pace, with clear correction and encouragement from day one.",
  },
  {
    title: "A caring school home",
    body: "Branches share one syllabus; guardians stay informed; stage moments are earned through steady practice.",
  },
] as const;

function upcomingEvents(events: Event[], limit = 3): Event[] {
  const now = Date.now();
  return events
    .filter((event) => {
      const end = event.end_date
        ? new Date(event.end_date).getTime()
        : new Date(event.start_date).getTime();
      return !Number.isNaN(end) && end >= now;
    })
    .sort((a, b) => +new Date(a.start_date) - +new Date(b.start_date))
    .slice(0, limit);
}

export default async function HomePage() {
  const [courses, events, faculty, branches, testimonials, gallery] = await Promise.all([
    safeList(getCourses),
    safeList(getEvents),
    safeList(getFacultyList),
    safeList(getBranches),
    safeList(getTestimonials),
    safeList(getGallery),
  ]);

  const featuredCourses = courses.data.slice(0, 3);
  const upcoming = upcomingEvents(events.data, 3);
  const facultyHighlight = faculty.data.slice(0, 4);
  const branchStrip = branches.data.slice(0, 4);
  const testimonialStrip = testimonials.data.slice(0, 2);
  const galleryStrip = gallery.data.slice(0, 8);

  return (
    <main>
      <HomeHero />

      {upcoming.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            overline="Calendar"
            title="Upcoming events"
            description="Arangetrams, festivals, and gatherings you can join or watch."
          />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((event) => (
              <li key={event.id}>
                <EventCard event={event} />
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <PublicButton href="/events" variant="secondary">
              All events
            </PublicButton>
          </div>
        </section>
      ) : null}

      {featuredCourses.length > 0 ? (
        <section className="border-y border-pdn-border bg-pdn-sandal/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              overline="Learn"
              title="Featured courses"
              description="Structured paths from first steps to advanced repertoire."
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCourses.map((course) => (
                <li key={course.id}>
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>
            <div className="mt-8 text-center">
              <PublicButton href="/courses" variant="secondary">
                Browse all courses
              </PublicButton>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          overline="Why here"
          title="Why learn with us"
          telugu="ఇక్కడ నేర్చుకోవడం ఎందుకు"
          description="A school that treats classical dance as both rigorous craft and a joyful shared life."
        />
        <ul className="grid gap-8 md:grid-cols-3">
          {WHY_POINTS.map((point) => (
            <li key={point.title} className="border-t border-pdn-gold/50 pt-6">
              <h3 className="text-xl text-pdn-ink">{point.title}</h3>
              <p className="mt-3 text-pdn-ink-muted">{point.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <PublicButton href="/kuchipudi" variant="ghost">
            About Kuchipudi
          </PublicButton>
        </div>
      </section>

      {facultyHighlight.length > 0 ? (
        <section className="border-y border-pdn-border bg-pdn-sandal/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              overline="Teachers"
              title="Faculty highlights"
              description="Guides who carry the art with patience and exactness."
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {facultyHighlight.map((member) => (
                <li key={member.id}>
                  <FacultyCard member={member} />
                </li>
              ))}
            </ul>
            <div className="mt-8 text-center">
              <PublicButton href="/faculty" variant="secondary">
                Meet the faculty
              </PublicButton>
            </div>
          </div>
        </section>
      ) : null}

      {branchStrip.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            overline="Near you"
            title="Our branches"
            description="Train close to home with one shared syllabus."
          />
          <ul className="grid gap-6 sm:grid-cols-2">
            {branchStrip.map((branch) => (
              <li key={branch.id}>
                <BranchCard branch={branch} />
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <PublicButton href="/branches" variant="secondary">
              All branches
            </PublicButton>
          </div>
        </section>
      ) : null}

      {testimonialStrip.length > 0 ? (
        <section className="border-y border-pdn-border bg-pdn-sandal/60">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionHeading
              overline="Voices"
              title="What families say"
              description="Words from students and guardians."
            />
            <ul className="grid gap-6 md:grid-cols-2">
              {testimonialStrip.map((item) => (
                <li key={item.id}>
                  <TestimonialCard testimonial={item} />
                </li>
              ))}
            </ul>
            <div className="mt-8 text-center">
              <PublicButton href="/testimonials" variant="secondary">
                More testimonials
              </PublicButton>
            </div>
          </div>
        </section>
      ) : null}

      {galleryStrip.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            overline="Moments"
            title="From the gallery"
            description="Classroom and stage photographs from our community."
          />
          <GalleryGrid items={galleryStrip} />
          <div className="mt-8 text-center">
            <PublicButton href="/gallery" variant="secondary">
              Full gallery
            </PublicButton>
          </div>
        </section>
      ) : null}

      {(courses.error ||
        events.error ||
        faculty.error ||
        branches.error ||
        testimonials.error ||
        gallery.error) && (
        <p className="mx-auto max-w-6xl px-4 pb-4 text-center text-sm text-pdn-ink-muted sm:px-6 lg:px-8">
          Some home sections could not be refreshed just now.{" "}
          <Link href="/contact" className="text-pdn-vermilion hover:underline">
            Contact us
          </Link>{" "}
          if you need details right away.
        </p>
      )}

      <EnquireCta
        title="Begin your journey"
        description="Enquire about admissions or book a demo class — we will help you choose the right level and branch."
      />
    </main>
  );
}
