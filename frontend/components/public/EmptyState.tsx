import { cn } from "@/lib/utils";
import { PublicButton } from "@/components/public/PublicButton";

type EmptyStateProps = {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
  className?: string;
};

export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-sm border border-dashed border-pdn-border bg-pdn-paper px-6 py-16 text-center",
        className,
      )}
      role="status"
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 48 48"
        fill="none"
        className="mb-4 text-pdn-gold"
        aria-hidden
      >
        <circle cx="24" cy="24" r="22" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
        <path
          d="M24 12c2.5 3.5 6 5.8 10 7-4 1.2-7.5 3.5-10 7-2.5-3.5-6-5.8-10-7 4-1.2 7.5-3.5 10-7Z"
          fill="currentColor"
          fillOpacity="0.25"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
      <h3 className="text-xl text-pdn-ink">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-pdn-ink-muted">{description}</p>
      ) : null}
      {actionHref && actionLabel ? (
        <PublicButton href={actionHref} className="mt-6" variant="secondary">
          {actionLabel}
        </PublicButton>
      ) : null}
    </div>
  );
}
