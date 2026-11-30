"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { GalleryItem } from "@/lib/public-api";
import { cn } from "@/lib/utils";

type GalleryGridProps = {
  items: GalleryItem[];
  className?: string;
};

export function GalleryGrid({ items, className }: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  const close = useCallback(() => {
    setActiveIndex(null);
    lastFocusRef.current?.focus();
  }, []);

  const open = (index: number, el: HTMLElement) => {
    lastFocusRef.current = el;
    setActiveIndex(index);
  };

  useEffect(() => {
    if (activeIndex === null) return;

    const node = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    if (!lastFocusRef.current) lastFocusRef.current = previouslyFocused;

    const focusables = node?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((i) => (i === null ? 0 : (i + 1) % items.length));
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((i) => (i === null ? 0 : (i - 1 + items.length) % items.length));
      }
      if (event.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex, close, items.length]);

  if (!items.length) return null;

  const active = activeIndex !== null ? items[activeIndex] : null;
  const activeAlt = (active?.alt_text || "").trim();

  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4", className)}>
        {items.map((item, index) => {
          const alt = (item.alt_text || "").trim();
          return (
            <li key={item.id}>
              <button
                type="button"
                className="group relative aspect-square w-full overflow-hidden rounded-sm border border-pdn-border bg-pdn-sandal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pdn-focus"
                onClick={(e) => open(index, e.currentTarget)}
                aria-label={`Open photograph: ${item.title}`}
                disabled={!alt}
              >
                {alt ? (
                  <Image
                    src={item.image}
                    alt={alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-3 text-center text-xs text-pdn-ink-muted">
                    {item.title}
                  </div>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {active && activeIndex !== null ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-pdn-ink/80 p-4"
          role="presentation"
          onClick={close}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative max-h-[90vh] w-full max-w-4xl rounded-sm bg-pdn-paper p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <h2 id={titleId} className="text-lg text-pdn-ink md:text-xl">
                {active.title}
              </h2>
              <button
                type="button"
                onClick={close}
                className="min-h-11 min-w-11 rounded-sm px-3 text-pdn-ink hover:bg-pdn-sandal"
                aria-label="Close photograph"
              >
                ✕
              </button>
            </div>
            <div className="relative mx-auto aspect-[4/3] max-h-[70vh] w-full bg-pdn-sandal">
              {activeAlt ? (
                <Image
                  src={active.image}
                  alt={activeAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-contain"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-pdn-ink-muted">
                  Image unavailable without alt text.
                </div>
              )}
            </div>
            {active.description ? (
              <p className="mt-3 text-sm text-pdn-ink-muted">{active.description}</p>
            ) : null}
            <div className="mt-4 flex justify-between gap-3">
              <button
                type="button"
                className="min-h-11 rounded-sm border border-pdn-border px-4 text-sm text-pdn-ink hover:border-pdn-gold"
                onClick={() =>
                  setActiveIndex((i) => (i === null ? 0 : (i - 1 + items.length) % items.length))
                }
              >
                Previous
              </button>
              <p className="self-center text-sm text-pdn-ink-muted">
                {activeIndex + 1} / {items.length}
              </p>
              <button
                type="button"
                className="min-h-11 rounded-sm border border-pdn-border px-4 text-sm text-pdn-ink hover:border-pdn-gold"
                onClick={() => setActiveIndex((i) => (i === null ? 0 : (i + 1) % items.length))}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
