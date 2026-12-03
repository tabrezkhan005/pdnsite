"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Batch = {
  id: string;
  name: string;
  course_title?: string;
  branch_name?: string;
  mode: string;
  is_active: boolean;
  active_students?: number;
  start_time?: string;
  end_time?: string;
  days_of_week?: number[];
};

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function TeacherBatchesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["teacher-batches"],
    queryFn: async () => {
      const res = await api.get("/v1/teacher/batches/");
      return (res.data.results || res.data) as Batch[];
    },
  });
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="teacher-display text-3xl font-semibold md:text-4xl">My batches</h1>
          <p className="mt-1 text-sm text-[#5c534b]">
            Classes you teach — jump to students or take attendance.
          </p>
        </div>
        <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load batches.</p>
      ) : rows.length === 0 ? (
        <div className="teacher-card p-8 text-center text-sm text-[#5c534b]">
          No active batches assigned.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((b) => (
            <div key={b.id} className="teacher-card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                {b.course_title || "Course"} · {b.mode}
              </p>
              <h2 className="teacher-display mt-1 text-2xl font-semibold">{b.name}</h2>
              <p className="mt-1 text-sm text-[#5c534b]">
                {b.branch_name || "—"}
                {b.days_of_week?.length
                  ? ` · ${b.days_of_week.map((d) => DAY[d] || d).join(", ")}`
                  : ""}
                {b.start_time && b.end_time
                  ? ` · ${String(b.start_time).slice(0, 5)}–${String(b.end_time).slice(0, 5)}`
                  : ""}
              </p>
              <p className="mt-3 text-sm font-semibold">
                {b.active_students ?? 0} active students
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/portal/teacher/students?batch=${b.id}`}
                  className="teacher-btn-primary h-9 px-3 text-xs"
                >
                  Students
                </Link>
                <Link
                  href="/portal/teacher/attendance"
                  className="teacher-btn-secondary h-9 px-3 text-xs"
                >
                  Attendance
                </Link>
                <Link
                  href="/portal/teacher/sessions"
                  className="teacher-btn-secondary h-9 px-3 text-xs"
                >
                  Sessions
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
