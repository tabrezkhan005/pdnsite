import type { Metadata } from "next";
import { EmptyState } from "@/components/public/EmptyState";
import { ErrorState } from "@/components/public/ErrorState";
import { FacultyCard } from "@/components/public/FacultyCard";
import { PageHero } from "@/components/public/PageHero";
import { getFacultyList, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Faculty",
  description: "Meet the teachers of Perin Devi Natyalayam.",
  path: "/faculty",
});

export default async function FacultyPage() {
  const { data: faculty, error } = await safeList(getFacultyList);

  return (
    <main>
      <PageHero
        title="Faculty"
        lead="Teachers who carry the art with patience and exactness."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Faculty" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {error ? <ErrorState className="mb-10" /> : null}
        {!error && faculty.length === 0 ? (
          <EmptyState
            title="No faculty profiles yet"
            description="Teacher profiles will appear here once published."
            actionHref="/about"
            actionLabel="About the school"
          />
        ) : null}
        {faculty.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {faculty.map((member) => (
              <li key={member.id}>
                <FacultyCard member={member} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </main>
  );
}
