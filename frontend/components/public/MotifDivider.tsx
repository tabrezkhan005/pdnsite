import { cn } from "@/lib/utils";

/** Subtle classical divider — lotus-inspired mark between rules. */
export function MotifDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn("flex items-center justify-center gap-3 text-pdn-gold", className)}
      aria-hidden
    >
      <span className="h-px w-12 bg-pdn-gold/60 sm:w-20" />
      <svg width="28" height="16" viewBox="0 0 28 16" fill="none" className="shrink-0">
        <path
          d="M14 1.5c1.8 2.4 4.2 4 7 4.8-2.8.8-5.2 2.4-7 4.8-1.8-2.4-4.2-4-7-4.8 2.8-.8 5.2-2.4 7-4.8Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.15"
        />
        <circle cx="14" cy="8" r="1.4" fill="currentColor" />
      </svg>
      <span className="h-px w-12 bg-pdn-gold/60 sm:w-20" />
    </div>
  );
}
