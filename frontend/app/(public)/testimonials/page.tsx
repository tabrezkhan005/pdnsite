import type { Metadata } from "next";
import { EmptyState } from "@/components/public/EmptyState";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { TestimonialCard } from "@/components/public/TestimonialCard";
import { getTestimonials, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Testimonials",
  description: "What families and students say about learning at Perin Devi Natyalayam.",
  path: "/testimonials",
});

export default async function TestimonialsPage() {
  const { data: testimonials, error } = await safeList(getTestimonials);

  return (
    <main>
      <PageHero
        title="Testimonials"
        lead="Words from our students and guardians."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Testimonials" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {error ? <ErrorState className="mb-10" /> : null}
        {!error && testimonials.length === 0 ? (
          <EmptyState
            title="No testimonials yet"
            description="Published testimonials will appear here."
            actionHref="/admissions#enquiry"
            actionLabel="Enquire"
          />
        ) : null}
        {testimonials.length > 0 ? (
          <ul className="grid gap-6 md:grid-cols-2">
            {testimonials.map((item) => (
              <li key={item.id}>
                <TestimonialCard testimonial={item} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </main>
  );
}
