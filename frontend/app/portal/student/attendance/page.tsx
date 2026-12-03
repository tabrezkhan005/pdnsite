"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type AttendanceSummary = {
  percentage?: number;
  present?: number;
  late?: number;
  absent?: number;
  excused?: number;
};

type Session = {
  id: string;
  batch_name?: string;
  starts_at: string;
  ends_at: string;
  mode: string;
  status: string;
};

export default function StudentAttendancePage() {
  const { data: summary, isLoading, error, refetch } = useQuery<AttendanceSummary>({
    queryKey: ["attendance-summary"],
    queryFn: async () => (await api.get("/v1/attendance/summary/")).data,
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ["student-sessions"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/sessions/");
      const rows = res.data.results || res.data;
      return (Array.isArray(rows) ? rows : []) as Session[];
    },
  });

  const tiles = [
    { label: "Present", value: summary?.present, color: "text-emerald-800" },
    { label: "Late", value: summary?.late, color: "text-amber-800" },
    { label: "Absent", value: summary?.absent, color: "text-[#9c2a2a]" },
    { label: "Excused", value: summary?.excused, color: "text-sky-800" },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="student-display text-3xl font-semibold md:text-4xl">Attendance</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Your class presence summary and schedule.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="student-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load attendance.</p>
      ) : summary ? (
        <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="student-card flex flex-col items-center justify-center p-8 text-center">
            <p className="text-5xl font-semibold tabular-nums text-[#9c2a2a]">
              {summary.percentage == null ? "—" : `${summary.percentage}%`}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
              Overall
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {tiles.map((t) => (
              <div key={t.label} className="student-card p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                  {t.label}
                </p>
                <p className={`mt-2 text-3xl font-semibold tabular-nums ${t.color}`}>
                  {t.value ?? 0}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="student-card p-8 text-center text-sm text-[#5c534b]">No attendance data yet.</div>
      )}

      <section className="space-y-2">
        <h2 className="student-display text-xl font-semibold">Your sessions</h2>
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Batch</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">When</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Mode</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-[#5c534b]">
                    No sessions yet.
                  </td>
                </tr>
              ) : (
                sessions.map((s) => (
                  <tr key={s.id} className="border-t border-[#d0c4b0]">
                    <td className="px-4 py-3 font-medium">{s.batch_name || "—"}</td>
                    <td className="px-4 py-3 text-[#5c534b]">
                      {new Date(s.starts_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">{s.mode}</td>
                    <td className="px-4 py-3">{s.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
