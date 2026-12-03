"use client";

import { useQuery } from "@tanstack/react-query";
import ChildSwitcher from "@/components/ChildSwitcher";
import { useSelectedChild } from "@/hooks/useSelectedChild";
import api from "@/lib/api";

type AttendanceSummary = {
  percentage?: number;
  present?: number;
  late?: number;
  absent?: number;
  excused?: number;
};

export default function GuardianAttendancePage() {
  const { childrenList, selectedId, setSelectedId, selected } = useSelectedChild();

  const { data: summary, isLoading, error, refetch } = useQuery<AttendanceSummary>({
    queryKey: ["guardian-attendance", selectedId],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/summary/", {
        params: { student_id: selectedId },
      });
      return res.data;
    },
    enabled: !!selectedId,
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
          <h1 className="guardian-display text-3xl font-semibold md:text-4xl">Attendance</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Summary for the selected child.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="guardian-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      <ChildSwitcher
        childrenList={childrenList}
        selectedId={selectedId}
        onChange={setSelectedId}
        tone="guardian"
      />

      {!selected ? (
        <p className="text-sm text-[#5c534b]">Select a child to view attendance.</p>
      ) : isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load attendance.</p>
      ) : summary ? (
        <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="guardian-card flex flex-col items-center justify-center p-8 text-center">
            <p className="text-5xl font-semibold tabular-nums text-[#9c2a2a]">
              {summary.percentage == null ? "—" : `${summary.percentage}%`}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
              Overall attendance
            </p>
            <p className="mt-3 text-sm font-medium">{selected.full_name}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {tiles.map((t) => (
              <div key={t.label} className="guardian-card p-4">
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
        <div className="guardian-card p-8 text-center text-sm text-[#5c534b]">
          No attendance data yet.
        </div>
      )}
    </div>
  );
}
