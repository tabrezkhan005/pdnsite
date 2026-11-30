import Link from "next/link";
import {
  FOOTER_QUICK_LINKS,
  LEGAL_LINKS,
  PUBLIC_NAV,
  SITE_NAME,
  whatsappHref,
} from "@/lib/site";
import { getBranches, safeList } from "@/lib/public-api";

export async function SiteFooter() {
  const { data: branches } = await safeList(getBranches);
  const wa = whatsappHref();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-pdn-footer text-pdn-footer-fg">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="font-heading text-2xl">{SITE_NAME}</p>
          <p lang="te" className="mt-1 font-te-serif text-pdn-footer-muted">
            పేరిన్ దేవి నాట్యాలయం
          </p>
          <p className="mt-4 text-sm leading-relaxed text-pdn-footer-muted">
            A Kuchipudi school rooted in tradition, discipline, and joyful learning for every age.
          </p>
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-11 items-center text-sm font-medium text-pdn-gold-soft underline-offset-4 hover:underline"
            >
              WhatsApp us
            </a>
          ) : null}
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-pdn-gold-soft">
            Explore
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {PUBLIC_NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-pdn-footer-muted hover:text-pdn-footer-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-pdn-gold-soft">
            Quick links
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {FOOTER_QUICK_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-pdn-footer-muted hover:text-pdn-footer-fg">
                  {item.label}
                </Link>
              </li>
            ))}
            {LEGAL_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-pdn-footer-muted hover:text-pdn-footer-fg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-pdn-gold-soft">
            Branches
          </h2>
          {branches.length === 0 ? (
            <p className="mt-4 text-sm text-pdn-footer-muted">
              Branch details will appear here once published.
            </p>
          ) : (
            <ul className="mt-4 space-y-4 text-sm">
              {branches.slice(0, 4).map((branch) => (
                <li key={branch.id}>
                  <Link
                    href={`/branches/${branch.slug}`}
                    className="font-medium text-pdn-footer-fg hover:underline"
                  >
                    {branch.name}
                  </Link>
                  <p className="mt-1 text-pdn-footer-muted">{branch.phone}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-sm text-pdn-footer-muted">
            Social links will be added when official accounts are confirmed.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-pdn-footer-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {year} {SITE_NAME}. All rights reserved.
          </p>
          <p>
            <Link href="/login" className="hover:text-pdn-footer-fg">
              Portal login
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
