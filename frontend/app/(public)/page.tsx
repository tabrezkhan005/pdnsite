import { PageHero } from "@/components/public/PageHero";
import { PublicButton } from "@/components/public/PublicButton";
import { SectionHeading } from "@/components/public/SectionHeading";
import { SITE_NAME } from "@/lib/site";

/**
 * STAGE 1 interim home — shell + real CTAs only.
 * Full marketing composition lands in STAGE 3.
 */
export default function HomePage() {
  return (
    <main>
      <PageHero
        title={SITE_NAME}
        telugu="పేరిన్ దేవి నాట్యాలయం"
        lead="Kuchipudi classical dance taught with lineage, care, and joy — for children and adults."
        priority
      >
        <div className="flex flex-wrap gap-3">
          <PublicButton href="/admissions#enquiry" size="lg">
            Enquire
          </PublicButton>
          <PublicButton href="/admissions#demo" size="lg" variant="secondary">
            Book a Demo Class
          </PublicButton>
        </div>
      </PageHero>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          overline="Welcome"
          title="A school rooted in tradition"
          telugu="సంప్రదాయంలో నాట్య విద్య"
          description="Public pages for courses, branches, faculty, events, and gallery are arriving next. Use Enquire to reach us today, or open the portal if you already study with us."
        />
        <div className="flex flex-wrap justify-center gap-3">
          <PublicButton href="/courses" variant="secondary">
            Browse courses
          </PublicButton>
          <PublicButton href="/login" variant="ghost">
            Student portal
          </PublicButton>
        </div>
      </section>
    </main>
  );
}
