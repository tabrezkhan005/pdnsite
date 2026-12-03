"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Session = {
  id: string;
  batch_name?: string;
  starts_at: string;
  ends_at: string;
  mode: string;
  status: string;
};

export default function TeacherSessionsPage() {
  const { data, isLoading, error, refetch } = useQuery<Session[]>({
    queryKey: ["teacher-sessions-all"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/sessions/");
      const rows = res.data.results || res.data;
      return Array.isArray(rows) ? rows : [];
    },
  });

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="teacher-display text-3xl font-semibold md:text-4xl">Sessions</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Your teaching schedule across batches.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load sessions.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Batch</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">When</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Mode</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Status</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]" />
              </tr>
            </thead>
            <tbody>
              {(data || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#5c534b]">
                    No sessions yet.
                  </td>
                </tr>
              ) : (
                (data || []).map((s) => (
                  <tr key={s.id} className="border-t border-[#d0c4b0]">
                    <td className="px-4 py-3 font-medium">{s.batch_name || "—"}</td>
                    <td className="px-4 py-3 text-[#5c534b]">
                      {new Date(s.starts_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">{s.mode}</td>
                    <td className="px-4 py-3">{s.status}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/portal/teacher/attendance?session=${s.id}`}
                        className="text-xs font-semibold text-[#9c2a2a] hover:underline"
                      >
                        Take attendance
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
