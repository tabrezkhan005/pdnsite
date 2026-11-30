"use client";

import { ErrorState } from "@/components/public/ErrorState";
import { PublicButton } from "@/components/public/PublicButton";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <ErrorState
        title="This page could not be loaded"
        description="Please try again. If the problem continues, return home or send us an enquiry."
      />
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <PublicButton type="button" onClick={reset}>
          Try again
        </PublicButton>
        <PublicButton href="/" variant="secondary">
          Home
        </PublicButton>
      </div>
    </main>
  );
}
