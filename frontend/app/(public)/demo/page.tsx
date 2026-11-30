import type { Metadata } from "next";
import { DemoBookingForm } from "@/components/public/DemoBookingForm";
import { PageHero } from "@/components/public/PageHero";
import { getBranches, getCourses, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Book a demo class",
  description:
    "Request a demo class at Perin Devi Natyalayam — a request only, not a confirmed booking.",
  path: "/demo",
});

type Props = { searchParams: Promise<{ course?: string; branch?: string }> };

export default async function DemoBookingPage({ searchParams }: Props) {
  const params = await searchParams;
  const [courses, branches] = await Promise.all([
    safeList(getCourses),
    safeList(getBranches),
  ]);

  const courseOptions = courses.data.map((c) => ({ value: c.slug, label: c.title }));
  const branchOptions = branches.data.map((b) => ({ value: b.slug, label: b.name }));
  const defaultCourse =
    courseOptions.find((c) => c.value === params.course)?.value ||
    courseOptions.find((c) => c.label === params.course)?.value ||
    "";
  const defaultBranch =
    branchOptions.find((b) => b.value === params.branch)?.value || "";

  return (
    <main>
      <PageHero
        title="Book a demo class"
        lead="Send a request for a trial class. We will confirm a slot with you — this form does not reserve a place."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/admissions", label: "Admissions" },
          { label: "Demo class" },
        ]}
      />

      <div className="mx-auto max-w-xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-sm border border-pdn-border bg-pdn-paper p-5 sm:p-6">
          {courseOptions.length === 0 ? (
            <p className="text-pdn-ink-muted">
              Courses are temporarily unavailable. Please try again shortly or use the{" "}
              <a href="/admissions#enquiry" className="text-pdn-vermilion underline-offset-2 hover:underline">
                enquiry form
              </a>
              .
            </p>
          ) : (
            <DemoBookingForm
              courseOptions={courseOptions}
              branchOptions={branchOptions}
              defaultCourse={defaultCourse}
              defaultBranch={defaultBranch}
            />
          )}
        </div>
      </div>
    </main>
  );
}
