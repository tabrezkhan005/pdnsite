import { cn } from "@/lib/utils";
import { PublicButton } from "@/components/public/PublicButton";

type ErrorStateProps = {
  title?: string;
  description?: string;
  retryHref?: string;
  className?: string;
};

export function ErrorState({
  title = "Something went wrong",
  description = "We could not load this content right now. Please try again in a moment.",
  retryHref,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "rounded-sm border border-pdn-vermilion/30 bg-pdn-paper px-6 py-12 text-center",
        className,
      )}
      role="alert"
    >
      <h3 className="text-xl text-pdn-vermilion">{title}</h3>
      <p className="mt-2 text-pdn-ink-muted">{description}</p>
      {retryHref ? (
        <PublicButton href={retryHref} className="mt-6" variant="secondary">
          Try again
        </PublicButton>
      ) : null}
    </div>
  );
}
