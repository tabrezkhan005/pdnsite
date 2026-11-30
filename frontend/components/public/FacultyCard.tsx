import Image from "next/image";
import Link from "next/link";
import type { Faculty } from "@/lib/public-api";
import { cn } from "@/lib/utils";

export function FacultyCard({ member, className }: { member: Faculty; className?: string }) {
  const branches = member.branches?.map((b) => b.name).filter(Boolean) ?? [];

  return (
    <article
      className={cn(
        "group overflow-hidden rounded-sm border border-pdn-border bg-pdn-paper transition-colors hover:border-pdn-gold",
        className,
      )}
    >
      <Link href={`/faculty/${member.id}`} className="block outline-offset-[-2px]">
        <div className="relative aspect-[3/4] bg-pdn-sandal">
          {member.image ? (
            <Image
              src={member.image}
              alt={`Portrait of ${member.name}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-heading text-4xl text-pdn-gold">
              {member.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="p-5">
          <h3 className="text-xl text-pdn-ink group-hover:text-pdn-vermilion">{member.name}</h3>
          <p className="mt-1 text-sm text-pdn-ink-muted">{member.role}</p>
          {member.bio_short ? (
            <p className="mt-3 line-clamp-3 text-sm text-pdn-ink-muted">{member.bio_short}</p>
          ) : null}
          {branches.length > 0 ? (
            <p className="mt-3 text-xs text-pdn-ink-muted">{branches.join(" · ")}</p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
