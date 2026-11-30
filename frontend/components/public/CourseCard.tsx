import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/lib/public-api";
import { cn } from "@/lib/utils";

export function CourseCard({ course, className }: { course: Course; className?: string }) {
  const feeOverview = (course.fee_overview || "").trim();

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-sm border border-pdn-border bg-pdn-paper transition-colors hover:border-pdn-gold",
        className,
      )}
    >
      <Link href={`/courses/${course.slug}`} className="flex h-full flex-col outline-offset-[-2px]">
        <div className="relative aspect-[4/3] bg-pdn-sandal">
          {course.image ? (
            <Image
              src={course.image}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-pdn-gold" aria-hidden>
              <span className="font-heading text-3xl">॥</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <h3 className="text-xl text-pdn-ink group-hover:text-pdn-vermilion">{course.title}</h3>
          {course.short_description ? (
            <p className="mt-2 line-clamp-3 flex-1 text-sm text-pdn-ink-muted">
              {course.short_description}
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-pdn-border pt-4 text-sm">
            <span className="text-pdn-ink-muted">{course.duration}</span>
            {feeOverview ? (
              <span className="line-clamp-2 max-w-[12rem] text-right font-medium text-pdn-vermilion">
                {feeOverview}
              </span>
            ) : null}
          </div>
        </div>
        <span className="sr-only">View course details</span>
      </Link>
    </article>
  );
}
