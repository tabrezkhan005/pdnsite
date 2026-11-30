import Link from "next/link";
import type { Branch } from "@/lib/public-api";
import { cn } from "@/lib/utils";

export function BranchCard({ branch, className }: { branch: Branch; className?: string }) {
  return (
    <article
      className={cn(
        "group rounded-sm border border-pdn-border bg-pdn-paper p-5 transition-colors hover:border-pdn-gold",
        className,
      )}
    >
      <Link href={`/branches/${branch.slug}`} className="block outline-offset-[-2px]">
        <h3 className="text-xl text-pdn-ink group-hover:text-pdn-vermilion">{branch.name}</h3>
        <p className="mt-3 whitespace-pre-line text-sm text-pdn-ink-muted">{branch.address}</p>
        <p className="mt-4 text-sm font-medium text-pdn-vermilion">
          <span className="sr-only">Phone: </span>
          {branch.phone}
        </p>
        <span className="mt-3 inline-block text-sm text-pdn-ink-muted underline-offset-4 group-hover:underline">
          Branch details
        </span>
      </Link>
    </article>
  );
}
