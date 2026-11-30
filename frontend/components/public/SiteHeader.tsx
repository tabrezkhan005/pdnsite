"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { PUBLIC_NAV, SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";
import { PublicButton } from "@/components/public/PublicButton";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const dismissMenu = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    const focusables = panel?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissMenu(true);
        return;
      }
      if (event.key !== "Tab" || !focusables?.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-pdn-border bg-pdn-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="min-w-0 shrink py-1" onClick={() => dismissMenu(false)}>
          <span className="block font-heading text-xl leading-tight text-pdn-ink sm:text-2xl">
            {SITE_NAME}
          </span>
          <span lang="te" className="block font-te-serif text-xs text-pdn-indigo sm:text-sm">
            పేరిన్ దేవి నాట్యాలయం
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {PUBLIC_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-sm px-2.5 py-2 text-sm text-pdn-ink-muted hover:text-pdn-vermilion",
                  active && "font-medium text-pdn-vermilion",
                )}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="hidden items-center gap-1 text-xs text-pdn-ink-muted sm:flex"
            title="Language switcher coming soon"
          >
            <span
              className="rounded-sm bg-pdn-sandal px-2 py-1 font-medium text-pdn-ink"
              aria-current="true"
            >
              EN
            </span>
            <span className="rounded-sm px-2 py-1 opacity-50" lang="te" aria-disabled="true">
              తె
            </span>
            <span className="sr-only">Telugu language option coming soon</span>
          </div>

          <PublicButton href="/admissions#enquiry" className="hidden sm:inline-flex" size="md">
            Enquire
          </PublicButton>

          <Link
            href="/login"
            className="hidden text-sm text-pdn-ink-muted hover:text-pdn-vermilion md:inline"
          >
            Portal
          </Link>

          <button
            ref={buttonRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-pdn-border text-pdn-ink lg:hidden"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden className="text-xl leading-none">
              {open ? "✕" : "☰"}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-40 bg-pdn-ink/40 lg:hidden"
          role="presentation"
          onClick={() => dismissMenu(true)}
        >
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="absolute right-0 top-0 flex h-full w-[min(100%,20rem)] flex-col bg-pdn-ivory shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-pdn-border px-4 py-3">
              <p className="font-heading text-lg text-pdn-ink">Menu</p>
              <button
                type="button"
                className="min-h-11 min-w-11 rounded-sm text-pdn-ink hover:bg-pdn-sandal"
                onClick={() => dismissMenu(true)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-4" aria-label="Mobile primary">
              {PUBLIC_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-sm px-3 py-3 text-base text-pdn-ink hover:bg-pdn-sandal"
                  onClick={() => dismissMenu(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/admissions#enquiry"
                className="mt-2 rounded-sm bg-pdn-vermilion px-3 py-3 text-center font-medium text-white"
                onClick={() => dismissMenu(false)}
              >
                Enquire
              </Link>
              <Link
                href="/login"
                className="rounded-sm px-3 py-3 text-base text-pdn-ink-muted hover:bg-pdn-sandal"
                onClick={() => dismissMenu(false)}
              >
                Student / Guardian Portal
              </Link>
            </nav>
          </div>
        </div>
      ) : null}
    </header>
  );
}
