import Image from "next/image";
import { PublicButton } from "@/components/public/PublicButton";
import { SITE_NAME } from "@/lib/site";

const HERO_IMAGE = "/images/home-hero.svg";

/**
 * First viewport only: brand, one headline, one lead, two CTAs, one full-bleed image.
 * Replace HERO_IMAGE with a school photograph when available (keep priority + sizes).
 */
export function HomeHero() {
  return (
    <section className="relative isolate min-h-[min(92vh,52rem)] overflow-hidden border-b border-pdn-border">
      <div className="absolute inset-0">
        <Image
          src={HERO_IMAGE}
          alt="Warm stage light over a classical dance floor — placeholder until school photography is added"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-pdn-ivory via-pdn-ivory/88 to-pdn-ivory/35"
          aria-hidden
        />
      </div>

      <div className="relative mx-auto flex min-h-[min(92vh,52rem)] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6 lg:px-8">
        <p
          lang="te"
          className="font-te-serif text-base text-pdn-indigo sm:text-lg"
        >
          పేరిన్ దేవి నాట్యాలయం
        </p>
        <h1 className="mt-3 max-w-3xl font-heading text-5xl leading-[1.08] text-pdn-ink sm:text-6xl md:text-7xl">
          {SITE_NAME}
        </h1>
        <p className="mt-5 max-w-xl text-xl text-pdn-ink md:text-2xl">
          The divine art of Kuchipudi
        </p>
        <p className="mt-4 max-w-xl text-base text-pdn-ink-muted md:text-lg">
          Lineage, discipline, and joy — classical dance for children and adults across our
          branches.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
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
