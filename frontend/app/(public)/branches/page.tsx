import type { Metadata } from "next";
import { BranchCard } from "@/components/public/BranchCard";
import { EmptyState } from "@/components/public/EmptyState";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { getBranches, safeList } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "Branches",
  description: "Find a Perin Devi Natyalayam branch near you — address, phone, and directions.",
  path: "/branches",
});

export default async function BranchesPage() {
  const { data: branches, error } = await safeList(getBranches);

  return (
    <main>
      <PageHero
        title="Branches"
        lead="Train close to home — each branch shares the same syllabus and care."
        breadcrumbs={[
          { href: "/", label: "Home" },
          { label: "Branches" },
        ]}
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {error ? <ErrorState className="mb-10" /> : null}
        {!error && branches.length === 0 ? (
          <EmptyState
            title="No branches published yet"
            description="Branch addresses will appear here once published."
            actionHref="/contact"
            actionLabel="Contact us"
          />
        ) : null}
        {branches.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2">
            {branches.map((branch) => (
              <li key={branch.id}>
                <BranchCard branch={branch} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <EnquireCta />
    </main>
  );
}
