import { cn } from "@/lib/utils";

/** Renders plain CMS / draft legal text safely (no HTML). Supports ## headings. */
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
      {blocks.map((block, index) => {
        if (block.startsWith("## ")) {
          return (
            <h2 key={index} className="pt-4 text-2xl text-pdn-ink md:text-3xl">
              {block.slice(3)}
            </h2>
          );
        }
        if (block.startsWith("# ")) {
          return (
            <h2 key={index} className="pt-4 text-2xl text-pdn-ink md:text-3xl">
              {block.slice(2)}
            </h2>
          );
        }
        if (block.startsWith("- ")) {
          const items = block
            .split("\n")
            .map((line) => line.replace(/^- /, "").trim())
            .filter(Boolean);
          return (
            <ul key={index} className="list-disc space-y-2 pl-5">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        if (/^\d+\.\s/.test(block)) {
          const items = block
            .split("\n")
            .map((line) => line.replace(/^\d+\.\s*/, "").trim())
            .filter(Boolean);
          return (
            <ol key={index} className="list-decimal space-y-2 pl-5">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          );
        }
        return (
          <p key={index} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}
