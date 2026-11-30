import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { EnquireCta } from "@/components/public/EnquireCta";
import { ErrorState } from "@/components/public/ErrorState";
import { PageHero } from "@/components/public/PageHero";
import { Prose } from "@/components/public/Prose";
import { getFaculty, getFacultyList, safeOne } from "@/lib/public-api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  try {
    const faculty = await getFacultyList();
    return faculty.map((member) => ({ id: member.id }));
  } catch (err) {
    if (process.env.SKIP_API_BUILD_CHECK === "1") return [];
    throw new Error(
      `Build aborted: cannot load faculty from the API for static params. ${err}`,
    );
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { data: member } = await safeOne(() => getFaculty(id));
  if (!member) {
    return buildMetadata({
      title: "Faculty",
      description: "Faculty profile at Perin Devi Natyalayam.",
      path: `/faculty/${id}`,
    });
  }
  return buildMetadata({
    title: member.name,
    description: member.bio?.slice(0, 160) || `${member.name} — ${member.role}`,
    path: `/faculty/${id}`,
    image: member.image,
  });
}

export default async function FacultyDetailPage({ params }: Props) {
  const { id } = await params;
  const { data: member, error } = await safeOne(() => getFaculty(id));

  if (!error && !member) notFound();

  if (error || !member) {
    return (
      <main>
        <PageHero
          title="Faculty"
          breadcrumbs={[
            { href: "/", label: "Home" },
            { href: "/faculty", label: "Faculty" },
            { label: "Unavailable" },
          ]}
        />
        <div className="mx-auto max-w-3xl px-4 py-14">
          <ErrorState retryHref="/faculty" />
        </div>
      </main>
    );
  }

  return (
    <main>
      <PageHero
        title={member.name}
        lead={member.role}
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/faculty", label: "Faculty" },
          { label: member.name },
        ]}
      />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[16rem_1fr] lg:px-8">
        <div className="relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-sm bg-pdn-sandal">
          {member.image ? (
            <Image
              src={member.image}
              alt={`Portrait of ${member.name}`}
              fill
              sizes="(max-width: 1024px) 80vw, 256px"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center font-heading text-5xl text-pdn-gold">
              {member.name.charAt(0)}
            </div>
          )}
        </div>
        <div className="space-y-6">
          {member.branches && member.branches.length > 0 ? (
            <p className="text-sm text-pdn-ink-muted">
              Branches:{" "}
              {member.branches.map((b) => b.name).join(" · ")}
            </p>
          ) : null}
          {member.bio ? (
            <Prose content={member.bio} />
          ) : member.bio_short ? (
            <p className="text-pdn-ink-muted">{member.bio_short}</p>
          ) : (
            <p className="text-pdn-ink-muted">Biography coming soon.</p>
          )}
        </div>
      </div>

      <EnquireCta />
    </main>
  );
}
