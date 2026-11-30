import Image from "next/image";
import { cn } from "@/lib/utils";
import { Breadcrumbs, type Crumb } from "@/components/public/Breadcrumbs";

type PageHeroProps = {
  title: string;
  lead?: string;
  telugu?: string;
  breadcrumbs?: Crumb[];
  imageSrc?: string | null;
  imageAlt?: string;
  priority?: boolean;
  className?: string;
  children?: React.ReactNode;
};

export function PageHero({
  title,
  lead,
  telugu,
  breadcrumbs,
  imageSrc,
  imageAlt = "",
  priority = false,
  className,
  children,
}: PageHeroProps) {
  return (
    <header
      className={cn(
        "relative overflow-hidden border-b border-pdn-border bg-pdn-sandal",
        className,
      )}
    >
      {imageSrc ? (
        <div className="absolute inset-0">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority={priority}
            sizes="100vw"
            className="object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-pdn-ivory/95 via-pdn-ivory/80 to-pdn-ivory/40"
            aria-hidden
          />
        </div>
      ) : (
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(184,146,42,0.18),_transparent_55%),linear-gradient(135deg,#F7F1E8_0%,#EDE3D4_100%)]"
          aria-hidden
        />
      )}

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        {breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}
        <h1 className="max-w-3xl text-4xl text-pdn-ink md:text-5xl">{title}</h1>
        {telugu ? (
          <p lang="te" className="mt-3 font-te-serif text-xl text-pdn-indigo md:text-2xl">
            {telugu}
          </p>
        ) : null}
        {lead ? (
          <p className="mt-4 max-w-2xl text-lg text-pdn-ink-muted md:text-xl">{lead}</p>
        ) : null}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </header>
  );
}
