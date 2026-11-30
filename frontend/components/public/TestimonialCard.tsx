import Image from "next/image";
import type { Testimonial } from "@/lib/public-api";
import { cn } from "@/lib/utils";

const FALLBACK_DISPLAY_NAME = "A parent";

export function TestimonialCard({
  testimonial,
  className,
}: {
  testimonial: Testimonial;
  className?: string;
}) {
  const name = (testimonial.display_name || "").trim() || FALLBACK_DISPLAY_NAME;

  return (
    <figure
      className={cn(
        "flex h-full flex-col rounded-sm border border-pdn-border bg-pdn-paper p-6",
        className,
      )}
    >
      <blockquote className="flex-1 text-pdn-ink">
        <p className="text-base leading-relaxed md:text-lg">&ldquo;{testimonial.text}&rdquo;</p>
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-pdn-border pt-4">
        {testimonial.image ? (
          <div className="relative size-12 overflow-hidden rounded-full bg-pdn-sandal">
            <Image
              src={testimonial.image}
              alt=""
              fill
              sizes="48px"
              className="object-cover"
            />
          </div>
        ) : null}
        <div>
          <p className="font-medium text-pdn-ink">{name}</p>
          {testimonial.course_name ? (
            <p className="text-sm text-pdn-ink-muted">{testimonial.course_name}</p>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
