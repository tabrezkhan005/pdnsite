"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareHeart,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

const NAV = [
  { href: "/portal/teacher", label: "Dashboard", icon: LayoutDashboard },
  { href: "/portal/teacher/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/portal/teacher/students", label: "My students", icon: GraduationCap },
  { href: "/portal/teacher/batches", label: "My batches", icon: Users },
  { href: "/portal/teacher/sessions", label: "Sessions", icon: CalendarDays },
  { href: "/portal/teacher/leaves", label: "Leave requests", icon: MessageSquareHeart },
  { href: "/portal/teacher/lessons", label: "Lessons", icon: BookOpen },
  { href: "/portal/teacher/quizzes", label: "Quizzes", icon: ClipboardList },
] as const;

function active(pathname: string, href: string) {
  if (href === "/portal/teacher") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function titleFor(pathname: string) {
  if (pathname.includes("/students/") && pathname !== "/portal/teacher/students") {
    return "Student history";
  }
  const hit = NAV.find((n) => active(pathname, n.href));
  return hit?.label || "Teacher";
}

export function TeacherShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role !== "STAFF") router.replace("/portal");
  }, [user, isLoading, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (isLoading || !user || user.role !== "STAFF") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#ebe4d8]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#9c2a2a] border-t-transparent" />
      </div>
    );
  }

  const name =
    `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.username;

  const sidebar = (
    <div className="flex h-full flex-col text-[#f3f6f8]">
      <div className="border-b border-white/15 px-4 py-5">
        <Link href="/portal/teacher" className="block">
          <span className="teacher-display block text-[22px] font-semibold text-[#e8c9a0]">
            Perin Devi
          </span>
          <span className="mt-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-white/50">
            Teacher portal
          </span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3" aria-label="Teacher">
        {NAV.map((item) => {
          const on = active(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                on
                  ? "bg-[#9c2a2a] text-white shadow-[inset_3px_0_0_0_#e8c9a0]"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/15 p-3">
        <div className="rounded-lg bg-white/10 px-3 py-2.5">
          <p className="truncate text-xs font-semibold text-white">{name}</p>
          <p className="text-[11px] text-white/50">Staff · @{user.username}</p>
          <button
            type="button"
            onClick={() => logout()}
            className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#e8c9a0] hover:underline"
          >
            <LogOut size={12} /> Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="teacher-app flex min-h-screen bg-[#ebe4d8] text-[#16120f]">
      {mobileOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={`teacher-sidebar fixed inset-y-0 left-0 z-50 flex w-[16.5rem] flex-col transition-transform lg:static ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
        style={{ backgroundColor: "#1c2834" }}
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
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5c534b]">
              Teaching desk
            </p>
            <h1 className="truncate text-[15px] font-semibold">{titleFor(pathname)}</h1>
          </div>
          <Link href="/portal/teacher/attendance" className="teacher-btn-primary h-9 px-3 text-xs">
            Mark attendance
          </Link>
        </header>
        <main className="min-w-0 flex-1 overflow-auto p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
