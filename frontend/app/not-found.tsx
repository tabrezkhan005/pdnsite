import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export default function NotFound() {
  return (
    <div className="flex min-h-full flex-col bg-pdn-ivory text-pdn-ink">
      <div className="mx-auto flex max-w-lg flex-1 flex-col justify-center px-4 py-24 text-center">
        <p className="font-heading text-sm uppercase tracking-[0.14em] text-pdn-vermilion">
          {SITE_NAME}
        </p>
        <h1 className="mt-4 text-4xl text-pdn-ink md:text-5xl">Page not found</h1>
        <p className="mt-4 text-pdn-ink-muted">
          That address is not on our site. Try the home page or contact us for help.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-sm bg-pdn-vermilion px-5 font-medium text-white hover:bg-pdn-vermilion-deep"
          >
            Home
          </Link>
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-sm border border-pdn-vermilion px-5 font-medium text-pdn-vermilion hover:bg-pdn-vermilion/5"
          >
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}
