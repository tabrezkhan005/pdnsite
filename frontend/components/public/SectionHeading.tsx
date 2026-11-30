import { cn } from "@/lib/utils";
import { MotifDivider } from "@/components/public/MotifDivider";

type SectionHeadingProps = {
  overline?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2" | "h3";
  telugu?: string;
};

export function SectionHeading({
  overline,
  title,
  description,
  align = "center",
  className,
  as: Tag = "h2",
  telugu,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "mb-10 max-w-3xl space-y-3",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {overline ? (
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-pdn-vermilion">
          {overline}
        </p>
      ) : null}
      <Tag className="text-3xl text-pdn-ink md:text-4xl">{title}</Tag>
      {telugu ? (
        <p lang="te" className="font-te-serif text-lg text-pdn-indigo md:text-xl">
          {telugu}
        </p>
      ) : null}
      <MotifDivider className={align === "left" ? "justify-start" : undefined} />
      {description ? (
        <p className="text-base text-pdn-ink-muted md:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
