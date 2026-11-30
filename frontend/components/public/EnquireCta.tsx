import { PublicButton } from "@/components/public/PublicButton";
import { MotifDivider } from "@/components/public/MotifDivider";

export function EnquireCta({
  title = "Ready to begin?",
  description = "Tell us about your child or yourself — we will help you choose a class and branch.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="border-t border-pdn-border bg-pdn-sandal">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl text-pdn-ink md:text-4xl">{title}</h2>
        <MotifDivider className="mt-4" />
        <p className="mt-4 text-pdn-ink-muted">{description}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <PublicButton href="/admissions#enquiry" size="lg">
            Enquire
          </PublicButton>
          <PublicButton href="/admissions#demo" size="lg" variant="secondary">
            Book a Demo Class
          </PublicButton>
        </div>
      </div>
    </section>
  );
}
