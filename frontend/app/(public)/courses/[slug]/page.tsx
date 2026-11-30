import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { PublicButton } from "@/components/public/PublicButton";
import { formatPaise } from "@/lib/format";
import { getCourse, getCourses, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try {
    const courses = await getCourses();
    return courses.map((course) => ({ slug: course.slug }));
  } catch {
    return [];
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

  const fee = formatPaise(course.monthly_fee, { fallback: "Contact us for fees" });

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
        <article>
          {course.image ? (
            <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-sm bg-pdn-sandal lg:hidden">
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
          <p className="mt-8 rounded-sm border border-pdn-border bg-pdn-paper p-4 text-sm text-pdn-ink-muted">
            Age groups, level structure, and weekly schedules are managed per batch in our
            academic system and are not yet exposed on this public page. Ask at enquiry and we
            will share the right level and timing for you.
          </p>
        </article>

        <aside className="h-fit rounded-sm border border-pdn-border bg-pdn-paper p-5 lg:sticky lg:top-24">
          <h2 className="text-lg text-pdn-ink">At a glance</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-pdn-ink-muted">Duration</dt>
              <dd className="font-medium text-pdn-ink">{course.duration}</dd>
            </div>
            <div>
              <dt className="text-pdn-ink-muted">Fee overview</dt>
              <dd className="font-medium text-pdn-vermilion">
                {course.monthly_fee != null ? `${fee} / month` : fee}
              </dd>
            </div>
          </dl>
          <PublicButton href="/admissions#enquiry" className="mt-6 w-full" size="lg">
            Enquire about this course
          </PublicButton>
        </aside>
      </div>

      <EnquireCta />
    </main>
  );
}
