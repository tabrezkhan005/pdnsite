import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { JsonLd } from "@/components/public/JsonLd";
import { PageHero } from "@/components/public/PageHero";
import { PublicButton } from "@/components/public/PublicButton";
import { branchJsonLd } from "@/lib/jsonld";
import { getBranch, getBranches, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

function isEmbeddableMap(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname.includes("google.com") &&
      (parsed.pathname.includes("/embed") || parsed.searchParams.has("output"))
    );
  } catch {
    return false;
  }
}

export async function generateStaticParams() {
  try {
    const branches = await getBranches();
    return branches.map((branch) => ({ slug: branch.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: branch } = await safeOne(() => getBranch(slug));
  if (!branch) {
    return buildMetadata({
      title: "Branch",
      description: "Branch details at Perin Devi Natyalayam.",
      path: `/branches/${slug}`,
    });
  }
  return buildMetadata({
    title: branch.name,
    description: `${branch.name} — ${branch.address.replace(/\s+/g, " ").slice(0, 120)}`,
    path: `/branches/${slug}`,
  });
}

export default async function BranchDetailPage({ params }: Props) {
  const { slug } = await params;
  const { data: branch, error } = await safeOne(() => getBranch(slug));

  if (!error && !branch) notFound();

  if (error || !branch) {
    return (
      <main>
        <PageHero
          title="Branch"
          breadcrumbs={[
            { href: "/", label: "Home" },
            { href: "/branches", label: "Branches" },
            { label: "Unavailable" },
          ]}
        />
        <div className="mx-auto max-w-3xl px-4 py-14">
          <ErrorState retryHref="/branches" />
        </div>
      </main>
    );
  }

  const embed = branch.map_url && isEmbeddableMap(branch.map_url);

  return (
    <main>
      <JsonLd data={branchJsonLd(branch)} />
      <PageHero
        title={branch.name}
        lead={branch.address}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/branches", label: "Branches" },
          { label: branch.name },
        ]}
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="space-y-6">
          <section>
            <h2 className="text-xl text-pdn-ink">Contact</h2>
            <dl className="mt-4 space-y-3 text-pdn-ink-muted">
              <div>
                <dt className="text-sm uppercase tracking-wide">Phone</dt>
                <dd>
                  <a href={`tel:${branch.phone}`} className="text-pdn-vermilion hover:underline">
                    {branch.phone}
                  </a>
                </dd>
              </div>
              {branch.email ? (
                <div>
                  <dt className="text-sm uppercase tracking-wide">Email</dt>
                  <dd>
                    <a
                      href={`mailto:${branch.email}`}
                      className="text-pdn-vermilion hover:underline"
                    >
                      {branch.email}
                    </a>
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-sm uppercase tracking-wide">Address</dt>
                <dd className="whitespace-pre-line text-pdn-ink">{branch.address}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-sm border border-pdn-border bg-pdn-paper p-5 text-sm text-pdn-ink-muted">
            <h2 className="text-lg text-pdn-ink">Class timings & faculty</h2>
            <p className="mt-2">
              Weekly timings are set per batch and are not yet published as a field on this API.
              Faculty are listed school-wide — we do not yet store which teacher teaches at which
              branch.
            </p>
            <p className="mt-3">
              See our{" "}
              <Link href="/faculty" className="text-pdn-vermilion underline-offset-2 hover:underline">
                faculty
              </Link>{" "}
              page, or enquire and we will share the schedule for this branch.
            </p>
          </section>

          <PublicButton href="/admissions#enquiry" size="lg">
            Enquire at this branch
          </PublicButton>
        </div>

        <div>
          <h2 className="text-xl text-pdn-ink">Map</h2>
          {embed && branch.map_url ? (
            <div className="mt-4 aspect-[4/3] overflow-hidden rounded-sm border border-pdn-border bg-pdn-sandal">
              <iframe
                title={`Map of ${branch.name}`}
                src={branch.map_url}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          ) : branch.map_url ? (
            <p className="mt-4">
              <a
                href={branch.map_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-pdn-vermilion underline-offset-2 hover:underline"
              >
                Open in Google Maps
              </a>
            </p>
          ) : (
            <p className="mt-4 text-pdn-ink-muted">Map link not published yet.</p>
          )}
        </div>
      </div>

      <EnquireCta />
    </main>
  );
}
