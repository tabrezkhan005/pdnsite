import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { PublicButton } from "@/components/public/PublicButton";
import { getCourse, getCourses, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

function formatDays(days: number[]): string {
  return days
    .map((d) => DAY_LABELS[d] ?? String(d))
    .filter(Boolean)
    .join(", ");
}

export async function generateStaticParams() {
  try {
    const courses = await getCourses();
    return courses.map((course) => ({ slug: course.slug }));
  } catch (err) {
    if (process.env.SKIP_API_BUILD_CHECK === "1") return [];
    throw new Error(
      `Build aborted: cannot load courses from the API for static params. ${err}`,
    );
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: course } = await safeOne(() => getCourse(slug));
  if (!course) {
    return buildMetadata({
      title: "Course",
      description: "Course details at Perin Devi Natyalayam.",
      path: `/courses/${slug}`,
    });
  }
  return buildMetadata({
    title: course.title,
    description: course.short_description || course.description.slice(0, 160),
    path: `/courses/${slug}`,
    image: course.image,
  });
}

export default async function CourseDetailPage({ params }: Props) {
  const { slug } = await params;
  const { data: course, error } = await safeOne(() => getCourse(slug));

  if (!error && !course) notFound();

  if (error || !course) {
    return (
      <main>
        <PageHero
          title="Course"
          breadcrumbs={[
            { href: "/", label: "Home" },
            { href: "/courses", label: "Courses" },
            { label: "Unavailable" },
          ]}
        />
        <div className="mx-auto max-w-3xl px-4 py-14">
          <ErrorState retryHref="/courses" />
        </div>
      </main>
    );
  }

  const feeOverview = (course.fee_overview || "").trim() || "Contact us for fees";
  const levels = course.levels ?? [];
  const schedule = course.schedule_overview ?? [];
  const ageBits: string[] = [];
  if (course.age_group_min != null) ageBits.push(`from ${course.age_group_min}`);
  if (course.age_group_max != null) ageBits.push(`to ${course.age_group_max}`);
  const ageLabel = ageBits.length ? `${ageBits.join(" ")} years` : null;

  return (
    <main>
      <PageHero
        title={course.title}
        lead={course.short_description || undefined}
        imageSrc={course.image}
        imageAlt={course.image ? `${course.title} class` : ""}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/courses", label: "Courses" },
          { label: course.title },
        ]}
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_18rem] lg:px-8">
        <article className="space-y-10">
          {course.image ? (
            <div className="relative mb-2 aspect-[16/9] overflow-hidden rounded-sm bg-pdn-sandal lg:hidden">
              <Image
                src={course.image}
                alt={`${course.title} class`}
                fill
                sizes="100vw"
                className="object-cover"
                priority
              />
            </div>
          ) : null}
          <Prose content={course.description} />

          <section>
            <h2 className="text-xl text-pdn-ink">Levels</h2>
            {levels.length === 0 ? (
              <p className="mt-3 text-sm text-pdn-ink-muted">
                Levels will be listed here when published for this course.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {levels.map((level) => (
                  <li
                    key={`${level.order}-${level.name}`}
                    className="rounded-sm border border-pdn-border bg-pdn-paper px-4 py-3"
                  >
                    <p className="font-medium text-pdn-ink">{level.name}</p>
                    {level.short_description ? (
                      <p className="mt-1 text-sm text-pdn-ink-muted">{level.short_description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="text-xl text-pdn-ink">Weekly schedule</h2>
            {schedule.length === 0 ? (
              <p className="mt-3 text-sm text-pdn-ink-muted">
                No active batches are published for this course yet. Ask at enquiry and we will
                share timings.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-pdn-border rounded-sm border border-pdn-border bg-pdn-paper">
                {schedule.map((row, index) => (
                  <li key={index} className="px-4 py-3 text-sm text-pdn-ink">
                    <p className="font-medium">
                      {formatDays(row.days_of_week || [])} · {row.time_band}
                    </p>
                    <p className="mt-1 text-pdn-ink-muted">
                      {row.branch?.name}
                      {row.level?.name ? ` · ${row.level.name}` : ""}
                      {row.mode ? ` · ${row.mode}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </article>

        <aside className="h-fit rounded-sm border border-pdn-border bg-pdn-paper p-5 lg:sticky lg:top-24">
          <h2 className="text-lg text-pdn-ink">At a glance</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-pdn-ink-muted">Duration</dt>
              <dd className="font-medium text-pdn-ink">{course.duration}</dd>
            </div>
            {ageLabel ? (
              <div>
                <dt className="text-pdn-ink-muted">Age range</dt>
                <dd className="font-medium text-pdn-ink">{ageLabel}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-pdn-ink-muted">Fee overview</dt>
              <dd className="font-medium text-pdn-vermilion">{feeOverview}</dd>
            </div>
          </dl>
          <PublicButton href="/admissions#enquiry" className="mt-6 w-full" size="lg">
            Enquire about this course
          </PublicButton>
          <PublicButton
            href={`/demo?course=${encodeURIComponent(course.slug)}`}
            className="mt-3 w-full"
            size="lg"
            variant="secondary"
          >
            Request a demo class
          </PublicButton>
          <p className="mt-3 text-xs text-pdn-ink-muted">
            Or open the{" "}
            <Link href="/demo" className="text-pdn-vermilion underline-offset-2 hover:underline">
              demo booking page
            </Link>
            .
          </p>
        </aside>
      </div>

      <EnquireCta />
    </main>
  );
}
