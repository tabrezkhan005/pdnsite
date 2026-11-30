import type { Metadata } from "next";
import { AdmissionsEnquiry } from "@/components/public/AdmissionsEnquiry";
import { PageHero } from "@/components/public/PageHero";
import { formatPaise } from "@/lib/format";
import { getCourses, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";
import { whatsappHref } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Admissions",
  description:
    "How to join Perin Devi Natyalayam — steps, fee overview, enquiry form, and demo class requests.",
  path: "/admissions",
});

const STEPS = [
  {
    title: "Enquire or book a demo",
    body: "Tell us the student’s age and interest. Prefer a trial? Request a demo class with a preferred time.",
  },
  {
    title: "We match a level and branch",
    body: "Our team suggests a course level, batch timing, and the nearest branch that fits your schedule.",
  },
  {
    title: "Enrol and begin",
    body: "Complete enrolment through the school office or portal. Fee invoices are issued in the guardian portal after you join.",
  },
] as const;

type Props = { searchParams: Promise<{ course?: string }> };

export default async function AdmissionsPage({ searchParams }: Props) {
  const { course: courseParam } = await searchParams;
  const { data: courses } = await safeList(getCourses);
  const courseOptions = courses.map((c) => ({ value: c.title, label: c.title }));
  const wa = whatsappHref();
  const matched = courses.find((c) => c.slug === courseParam || c.title === courseParam);
  const defaultCourse = matched?.title || "";

  return (
    <main>
      <PageHero
        title="Admissions"
        lead="Join a tradition of careful teaching — enquire below or book a demo class."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Admissions" },
        ]}
      />

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_minmax(0,26rem)] lg:px-8">
        <div className="space-y-12">
          <section>
            <h2 className="text-2xl text-pdn-ink md:text-3xl">How to join</h2>
            <ol className="mt-6 space-y-6">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-pdn-vermilion font-heading text-lg text-white"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg text-pdn-ink">{step.title}</h3>
                    <p className="mt-1 text-pdn-ink-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2 className="text-2xl text-pdn-ink md:text-3xl">Fees overview</h2>
            {courses.length === 0 ? (
              <p className="mt-4 text-pdn-ink-muted">
                Published course fees will appear here. Ask via the enquiry form for current rates.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-pdn-border rounded-sm border border-pdn-border bg-pdn-paper">
                {courses.map((course) => (
                  <li
                    key={course.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3 text-sm"
                  >
                    <span className="font-medium text-pdn-ink">{course.title}</span>
                    <span className="text-pdn-ink-muted">
                      {course.monthly_fee != null
                        ? `${formatPaise(course.monthly_fee)} / month · ${course.duration}`
                        : `Fee on enquiry · ${course.duration}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-pdn-ink-muted">
              Amounts are indicative monthly course fees from the public catalogue. Concessions,
              taxes, and one-time charges are confirmed at enrolment.
            </p>
          </section>

          {wa ? (
            <p className="text-sm text-pdn-ink-muted">
              Prefer chat?{" "}
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-pdn-vermilion underline-offset-2 hover:underline"
              >
                Message us on WhatsApp
              </a>
              .
            </p>
          ) : null}
        </div>

        <div className="space-y-6">
          <section
            id="enquiry"
            className="scroll-mt-28 rounded-sm border border-pdn-border bg-pdn-paper p-5 sm:p-6"
          >
            <h2 className="text-2xl text-pdn-ink">Enquiry & demo class</h2>
            <p className="mt-2 text-sm text-pdn-ink-muted">
              Use the form for admissions questions or a demo request. Demo preferred times are
              saved in the message — there is no live booking calendar yet. We do not send this
              data to advertising or analytics vendors.
            </p>
            <p className="mt-3 text-sm">
              <a href="#demo" className="text-pdn-vermilion underline-offset-2 hover:underline">
                Jump to demo class mode
              </a>
            </p>
            <div className="mt-6">
              <AdmissionsEnquiry courseOptions={courseOptions} defaultCourse={defaultCourse} />
            </div>
          </section>

          <section id="demo" className="scroll-mt-28 sr-only" aria-hidden>
            Demo class anchor for deep links
          </section>
        </div>
      </div>
    </main>
  );
}
