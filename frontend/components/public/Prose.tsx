import { cn } from "@/lib/utils";

/** Renders plain CMS text as paragraphs (newlines preserved safely — no HTML injection). */
export function Prose({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  return (
    <div className={cn("space-y-4 text-base leading-relaxed text-pdn-ink md:text-lg", className)}>
      {blocks.map((block, index) => (
        <p key={index} className="whitespace-pre-line">
          {block}
        </p>
      ))}
    </div>
  );
}
