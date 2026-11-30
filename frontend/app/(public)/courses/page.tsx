import type { Metadata } from "next";
import { CourseCard } from "@/components/public/CourseCard";
import { EmptyState } from "@/components/public/EmptyState";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { getCourses, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Courses",
  description:
    "Kuchipudi courses at Perin Devi Natyalayam — duration, fees, and paths for every stage of learning.",
  path: "/courses",
});

export default async function CoursesPage() {
  const { data: courses, error } = await safeList(getCourses);

  return (
    <main>
      <PageHero
        title="Courses"
        lead="Structured Kuchipudi learning — from first steps to advanced repertoire."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Courses" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {error ? <ErrorState className="mb-10" /> : null}
        {!error && courses.length === 0 ? (
          <EmptyState
            title="No courses published yet"
            description="Course listings will appear here once they are added in the admin. You can still send an enquiry."
            actionHref="/admissions#enquiry"
            actionLabel="Enquire"
          />
        ) : null}
        {courses.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <li key={course.id}>
                <CourseCard course={course} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <EnquireCta />
    </main>
  );
}
