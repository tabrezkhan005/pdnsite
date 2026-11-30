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
  } catch (err) {
    if (process.env.SKIP_API_BUILD_CHECK === "1") return [];
    throw new Error(
      `Build aborted: cannot load branches from the API for static params. ${err}`,
    );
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

          <section>
            <h2 className="text-lg text-pdn-ink">Faculty at this branch</h2>
            {branch.faculty && branch.faculty.length > 0 ? (
              <ul className="mt-4 space-y-3">
                {branch.faculty.map((member) => (
                  <li key={member.id} className="rounded-sm border border-pdn-border bg-pdn-paper p-4">
                    <Link
                      href={`/faculty/${member.id}`}
                      className="font-medium text-pdn-ink hover:text-pdn-vermilion"
                    >
                      {member.name}
                    </Link>
                    <p className="text-sm text-pdn-ink-muted">{member.role}</p>
                    {member.bio_short ? (
                      <p className="mt-2 line-clamp-2 text-sm text-pdn-ink-muted">{member.bio_short}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-pdn-ink-muted">
                Faculty for this branch will appear here when linked in the catalogue. See the{" "}
                <Link href="/faculty" className="text-pdn-vermilion underline-offset-2 hover:underline">
                  faculty
                </Link>{" "}
                page for the full list.
              </p>
            )}
          </section>

          <PublicButton href="/admissions#enquiry" size="lg">
            Enquire at this branch
          </PublicButton>
          <PublicButton
            href={`/demo?branch=${encodeURIComponent(branch.slug)}`}
            size="lg"
            variant="secondary"
            className="mt-3"
          >
            Request a demo at this branch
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
