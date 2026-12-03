"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { isDemoMode } from "@/lib/demo";
import {
  ADMIN_NAV,
  adminPageTitle,
  adminPathActive,
} from "@/components/admin/admin-nav";

const SIDEBAR_KEY = "pdn-admin-sidebar-collapsed";
const SECTIONS_KEY = "pdn-admin-nav-sections";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "ADMIN") router.replace("/portal");
  }, [user, isLoading, router]);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
      const raw = localStorage.getItem(SECTIONS_KEY);
      if (raw) setOpenSections(JSON.parse(raw) as Record<string, boolean>);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const activeBySection = useMemo(() => {
    const map: Record<string, boolean> = {};
    ADMIN_NAV.forEach((g) => {
      map[g.section] = g.items.some((i) => adminPathActive(pathname, i.href));
    });
    return map;
  }, [pathname]);

  const isSectionOpen = (section: string) => {
    if (activeBySection[section]) return true;
    if (section in openSections) return !!openSections[section];
    return true;
  };

  const toggleSection = (section: string) => {
    setOpenSections((prev) => {
      const current = section in prev ? prev[section] : isSectionOpen(section);
      const next = { ...prev, [section]: !current };
      try {
        localStorage.setItem(SECTIONS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      const next = !c;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  if (isLoading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#ebe4d8]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#9c2a2a] border-t-transparent" />
      </div>
    );
  }

  const title = adminPageTitle(pathname);

  const sidebar = (
    <div className="flex h-full flex-col text-[#f7f3ec]">
      <div className={`border-b border-white/15 ${collapsed ? "px-3 py-4" : "px-4 py-5"}`}>
        <Link href="/portal/admin" className="block" title="Perin Devi Natyalayam">
          <span className="admin-display block text-[22px] font-semibold leading-none tracking-[-0.02em] text-[#e8c9a0]">
            {collapsed ? "PD" : "Perin Devi"}
          </span>
          {!collapsed ? (
            <span className="mt-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#f7f3ec]/55">
              Institute admin
            </span>
          ) : null}
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3" aria-label="Admin">
        {ADMIN_NAV.map((group) => {
          const items = group.items.filter((i) => !i.demoOnly || isDemoMode);
          if (!items.length) return null;
          const open = collapsed ? true : isSectionOpen(group.section);
          return (
            <div key={group.section}>
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => toggleSection(group.section)}
                  className="mb-0.5 flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f7f3ec]/50 hover:bg-white/10 hover:text-[#f7f3ec]/90"
                  aria-expanded={open}
                >
                  {group.section}
                  <ChevronDown
                    size={13}
                    className={`transition-transform ${open ? "" : "-rotate-90"}`}
                  />
                </button>
              ) : (
                <div className="my-2 h-px bg-white/15" aria-hidden="true" />
              )}
              {open ? (
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const active = adminPathActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          title={item.label}
                          className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                            collapsed ? "justify-center px-0" : ""
                          } ${
                            active
                              ? "bg-[#9c2a2a] text-white shadow-[inset_3px_0_0_0_#e8c9a0]"
                              : "text-[#f7f3ec]/80 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {collapsed ? (
                            <span className="text-[11px] font-bold tracking-wide">
                              {item.label.slice(0, 2)}
                            </span>
                          ) : (
                            item.label
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>
          );
        })}
      </nav>

      <div className={`border-t border-white/15 ${collapsed ? "p-2" : "p-3"}`}>
        <button
          type="button"
          onClick={toggleCollapsed}
          className="mb-2 hidden w-full items-center justify-center gap-2 rounded-md px-2.5 py-2 text-xs font-medium text-[#f7f3ec]/60 hover:bg-white/10 hover:text-white lg:flex"
          aria-pressed={collapsed}
        >
          {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          {!collapsed ? "Collapse" : null}
        </button>
        {!collapsed ? (
          <div className="rounded-lg bg-white/10 px-3 py-2.5">
            <p className="truncate text-xs font-semibold text-white">{user.username}</p>
            <p className="text-[11px] text-[#f7f3ec]/55">Administrator</p>
            <button
              type="button"
              onClick={() => logout()}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#e8c9a0] hover:underline"
            >
              <LogOut size={12} /> Logout
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => logout()}
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-md text-[#f7f3ec]/75 hover:bg-white/10"
            title="Logout"
          >
            <LogOut size={15} />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="admin-app flex min-h-screen bg-[#ebe4d8] text-[#16120f]">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={`admin-sidebar fixed inset-y-0 left-0 z-50 flex w-[17.5rem] flex-col transition-[width,transform] duration-200 lg:static ${
          collapsed ? "lg:w-[4.5rem]" : "lg:w-[17.5rem]"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        style={{ backgroundColor: "#16120f", color: "#f7f3ec" }}
      >
        {sidebar}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[#d0c4b0] bg-[#f7f3ec] px-4 md:px-6">
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#d0c4b0] bg-white lg:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Open menu"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5c534b]">
              Perin Devi Natyalayam
            </p>
            <h1 className="truncate text-[15px] font-semibold tracking-tight text-[#16120f]">
              {title}
            </h1>
          </div>
          <Link href="/portal/admin" className="admin-btn-secondary hidden h-9 px-3 text-xs sm:inline-flex">
            <LayoutDashboard size={14} /> Dashboard
          </Link>
          <Link
            href="/portal/admin/students/create"
            className="admin-btn-primary h-9 px-3 text-xs"
          >
            Enroll student
          </Link>
        </header>

        <main className="min-w-0 flex-1 overflow-auto p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
