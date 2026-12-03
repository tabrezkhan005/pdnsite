"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  GraduationCap,
  MessageSquare,
  Users,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import api from "@/lib/api";

type Dash = {
  students: number;
  guardians: number;
  staff: number;
  batches: number;
  open_invoices: number;
  enquiries: number;
  sessions_upcoming: number;
};

const QUICK = [
  {
    href: "/portal/admin/students/create",
    label: "Enroll student",
    hint: "Create login + guardian",
    icon: GraduationCap,
  },
  {
    href: "/portal/admin/staff/create",
    label: "Add teacher",
    hint: "Staff portal account",
    icon: Users,
  },
  {
    href: "/portal/admin/guardians/create",
    label: "Add guardian",
    hint: "Parent portal login",
    icon: Users,
  },
  {
    href: "/portal/admin/branches/create",
    label: "Add branch",
    hint: "Studio or online",
    icon: BookOpen,
  },
  {
    href: "/portal/admin/offline-pay",
    label: "Record payment",
    hint: "Cash / UPI / transfer",
    icon: Wallet,
  },
  {
    href: "/portal/admin/pages/create",
    label: "New site page",
    hint: "Public CMS content",
    icon: ClipboardList,
  },
  {
    href: "/portal/admin/lms/lessons",
    label: "Manage lessons",
    hint: "LMS practice content",
    icon: BookOpen,
  },
  {
    href: "/portal/admin/attendance",
    label: "Mark attendance",
    hint: "Class presence today",
    icon: ClipboardCheck,
  },
] as const;

export default function AdminPortal() {
  const { user } = useAuth();
  const { data: dash, isLoading, error, refetch } = useQuery<Dash>({
    queryKey: ["ops-dashboard"],
    queryFn: async () => (await api.get("/v1/ops/dashboard/")).data,
  });

  const name =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "Admin";

  const metrics = [
    {
      label: "Active students",
      value: dash?.students,
      href: "/portal/admin/students",
      icon: GraduationCap,
    },
    {
      label: "Guardians",
      value: dash?.guardians,
      href: "/portal/admin/guardians",
      icon: Users,
    },
    {
      label: "Staff",
      value: dash?.staff,
      href: "/portal/admin/staff",
      icon: Users,
    },
    {
      label: "Batches",
      value: dash?.batches,
      href: "/portal/admin/batches",
      icon: BookOpen,
    },
    {
      label: "Open invoices",
      value: dash?.open_invoices,
      href: "/portal/admin/invoices",
      icon: CreditCard,
    },
    {
      label: "New enquiries",
      value: dash?.enquiries,
      href: "/portal/admin/enquiries",
      icon: MessageSquare,
    },
    {
      label: "Upcoming sessions",
      value: dash?.sessions_upcoming,
      href: "/portal/admin/sessions",
      icon: CalendarDays,
    },
    {
      label: "Attendance desk",
      value: "Go",
      href: "/portal/admin/attendance",
      icon: ClipboardCheck,
      isAction: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-[#d0c4b0] bg-[#f7f3ec] px-6 py-7 md:px-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(900px 280px at 0% 0%, rgba(156,42,42,.16), transparent 55%), radial-gradient(700px 260px at 100% 0%, rgba(232,201,160,.35), transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5c534b]">
              School operations
            </p>
            <h1 className="admin-display mt-2 text-4xl font-semibold tracking-[-0.02em] text-[#16120f] md:text-5xl">
              Namaste, {name.split(" ")[0]}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#5c534b]">
              Run enrollments, classes, fees, and site content from one place — every
              control below opens a live admin screen.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => refetch()}
              className="admin-btn-secondary h-10 px-3.5 text-sm"
            >
              Refresh figures
            </button>
            <Link
              href="/portal/admin/students/create"
              className="admin-btn-primary h-10 px-3.5 text-sm"
            >
              Enroll student <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
            Live snapshot
          </h2>
          {isLoading ? <span className="text-xs text-[#5c534b]">Loading…</span> : null}
          {error ? <span className="text-xs text-[#9c2a2a]">Could not load metrics</span> : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((m) => (
            <Link
              key={m.label}
              href={m.href}
              className="admin-card group p-4 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                  {m.label}
                </p>
                <span className="grid h-8 w-8 place-items-center rounded-md bg-[#16120f] text-white">
                  <m.icon size={15} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-[#16120f]">
                {m.value ?? "—"}
              </p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9c2a2a]">
                {m.isAction ? "Open attendance" : "Open"} <ArrowRight size={12} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
            Quick actions
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {QUICK.map((q) => (
              <Link
                key={q.href}
                href={q.href}
                className="admin-card flex items-start gap-3 p-4 transition-colors"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#16120f] text-white">
                  <q.icon size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#16120f]">{q.label}</span>
                  <span className="mt-0.5 block text-xs text-[#5c534b]">{q.hint}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
            Today’s desk
          </h2>
          <div className="admin-card space-y-1 p-2">
            {[
              { href: "/portal/admin/enquiries", label: "Review enquiries", meta: "CRM inbox" },
              { href: "/portal/admin/attendance", label: "Mark attendance", meta: "Class ops" },
              { href: "/portal/admin/sessions", label: "Upcoming sessions", meta: "Schedule" },
              { href: "/portal/admin/invoices", label: "Chase open invoices", meta: "Fees" },
              { href: "/portal/admin/broadcasts", label: "Send a broadcast", meta: "Comms" },
              { href: "/portal/admin/lms/quizzes", label: "Quizzes & exams", meta: "LMS" },
              { href: "/portal/admin/certificates", label: "Issue certificates", meta: "Academics" },
              { href: "/portal/admin/audit", label: "Audit log", meta: "Security" },
            ].map((row) => (
              <Link
                key={row.href}
                href={row.href}
                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-white"
              >
                <span>
                  <span className="block text-sm font-semibold text-[#16120f]">{row.label}</span>
                  <span className="text-[11px] text-[#5c534b]">{row.meta}</span>
                </span>
                <ArrowRight size={14} className="text-[#5c534b]" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
