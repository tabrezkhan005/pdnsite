"use client";

import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-full flex-col bg-pdn-ivory text-pdn-ink">
      <div className="mx-auto flex max-w-lg flex-1 flex-col justify-center px-4 py-24 text-center">
        <p className="font-heading text-sm uppercase tracking-[0.14em] text-pdn-vermilion">
          {SITE_NAME}
        </p>
        <h1 className="mt-4 text-4xl text-pdn-ink">Something went wrong</h1>
        <p className="mt-4 text-pdn-ink-muted">
          Please try again. If the problem continues, return home or send us a message.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 items-center rounded-sm bg-pdn-vermilion px-5 font-medium text-white hover:bg-pdn-vermilion-deep"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm border border-pdn-vermilion px-5 font-medium text-pdn-vermilion hover:bg-pdn-vermilion/5"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
