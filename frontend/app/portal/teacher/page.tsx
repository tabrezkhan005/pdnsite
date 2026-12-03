"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  GraduationCap,
  MessageSquareHeart,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import api from "@/lib/api";

type Dash = {
  batches: number;
  students: number;
  sessions_upcoming: number;
  sessions_today: number;
  pending_leaves: number;
  can_record_payments: boolean;
  is_teacher: boolean;
};

type Session = {
  id: string;
  batch_name?: string;
  starts_at: string;
  ends_at: string;
  mode: string;
  status: string;
};

export default function TeacherDashboard() {
  const { user } = useAuth();
  const name =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "Teacher";

  const { data: dash, isLoading, refetch } = useQuery<Dash>({
    queryKey: ["teacher-dashboard"],
    queryFn: async () => (await api.get("/v1/teacher/dashboard/")).data,
  });

  const { data: sessions } = useQuery<Session[]>({
    queryKey: ["teacher-sessions-preview"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/sessions/");
      const rows = res.data.results || res.data;
      return Array.isArray(rows) ? rows.slice(0, 5) : [];
    },
  });

  const metrics = [
    { label: "My students", value: dash?.students, href: "/portal/teacher/students", icon: GraduationCap },
    { label: "Active batches", value: dash?.batches, href: "/portal/teacher/sessions", icon: BookOpen },
    { label: "Sessions today", value: dash?.sessions_today, href: "/portal/teacher/attendance", icon: ClipboardCheck },
    { label: "Upcoming", value: dash?.sessions_upcoming, href: "/portal/teacher/sessions", icon: CalendarDays },
    { label: "Pending leaves", value: dash?.pending_leaves, href: "/portal/teacher/leaves", icon: MessageSquareHeart },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-[#d0c4b0] bg-[#f7f3ec] px-6 py-7 md:px-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(800px 260px at 0% 0%, rgba(28,40,52,.12), transparent 55%), radial-gradient(700px 240px at 100% 0%, rgba(156,42,42,.12), transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5c534b]">
              Teaching desk
            </p>
            <h1 className="teacher-display mt-2 text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
              Namaste, {name.split(" ")[0]}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#5c534b]">
              Mark attendance, follow each student’s history, review leave requests, and
              open LMS lessons — all for your batches.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3.5 text-sm">
              Refresh
            </button>
            <Link href="/portal/teacher/attendance" className="teacher-btn-primary h-10 px-3.5 text-sm">
              Mark attendance <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
          Snapshot {isLoading ? "· loading…" : ""}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {metrics.map((m) => (
            <Link key={m.label} href={m.href} className="teacher-card p-4 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                  {m.label}
                </p>
                <span className="grid h-8 w-8 place-items-center rounded-md bg-[#1c2834] text-white">
                  <m.icon size={15} />
                </span>
              </div>
              <p className="mt-3 text-3xl font-semibold tabular-nums">{m.value ?? "—"}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9c2a2a]">
                Open <ArrowRight size={12} />
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
              Recent sessions
            </h2>
            <Link href="/portal/teacher/sessions" className="text-xs font-semibold text-[#9c2a2a] hover:underline">
              View all
            </Link>
          </div>
          <div className="teacher-card divide-y divide-[#d0c4b0] overflow-hidden">
            {(sessions || []).length === 0 ? (
              <p className="p-4 text-sm text-[#5c534b]">No sessions assigned yet.</p>
            ) : (
              (sessions || []).map((s) => (
                <Link
                  key={s.id}
                  href={`/portal/teacher/attendance?session=${s.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-white"
                >
                  <span>
                    <span className="block text-sm font-semibold">{s.batch_name || "Batch session"}</span>
                    <span className="text-xs text-[#5c534b]">
                      {new Date(s.starts_at).toLocaleString()} · {s.mode} · {s.status}
                    </span>
                  </span>
                  <ArrowRight size={14} className="text-[#5c534b]" />
                </Link>
              ))
            )}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
            Quick actions
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { href: "/portal/teacher/attendance", label: "Take attendance", hint: "Roster for a session" },
              { href: "/portal/teacher/students", label: "Student history", hint: "Progress & engagement" },
              { href: "/portal/teacher/batches", label: "My batches", hint: "Classes you teach" },
              { href: "/portal/teacher/leaves", label: "Leave requests", hint: "Approve or reject" },
              { href: "/portal/teacher/lessons", label: "Lessons", hint: "LMS practice content" },
              { href: "/portal/teacher/quizzes", label: "Quizzes", hint: "Assessments & exams" },
              { href: "/portal/teacher/sessions", label: "All sessions", hint: "Your teaching schedule" },
            ].map((q) => (
              <Link key={q.href} href={q.href} className="teacher-card p-4 transition-colors">
                <span className="block text-sm font-semibold">{q.label}</span>
                <span className="mt-0.5 block text-xs text-[#5c534b]">{q.hint}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
