"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

const NAV = [
  { href: "/portal/guardian", label: "Overview", exact: true },
  { href: "/portal/guardian/attendance", label: "Attendance" },
  { href: "/portal/guardian/dues", label: "Dues" },
  { href: "/portal/guardian/receipts", label: "Receipts" },
  { href: "/portal/guardian/preferences", label: "Preferences" },
];

export default function GuardianShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card p-4 shadow-sm">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-heading font-bold text-primary">Guardian Portal</h1>
            <p className="text-sm text-muted-foreground">
              Welcome, {user.first_name || user.username}
            </p>
          </div>
          <button
            onClick={logout}
            className="self-start text-sm font-medium text-destructive hover:underline"
          >
            Logout
          </button>
        </div>
        <nav
          className="mx-auto mt-4 flex max-w-5xl gap-2 overflow-x-auto pb-1"
          aria-label="Guardian portal"
        >
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}
