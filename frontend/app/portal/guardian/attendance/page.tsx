"use client";

import { useQuery } from "@tanstack/react-query";
import GuardianShell from "@/components/GuardianShell";
import ChildSwitcher from "@/components/ChildSwitcher";
import { useSelectedChild } from "@/hooks/useSelectedChild";
import api from "@/lib/api";

export default function GuardianAttendancePage() {
  const { childrenList, selectedId, setSelectedId, selected } = useSelectedChild();

  const { data: summary, isLoading } = useQuery({
    queryKey: ["guardian-attendance", selectedId],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/summary/", {
        params: { student_id: selectedId },
      });
      return res.data;
    },
    enabled: !!selectedId,
  });

  return (
    <GuardianShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-heading font-semibold">Attendance</h2>
          <p className="text-sm text-muted-foreground">Summary for the selected child.</p>
        </div>

        <ChildSwitcher
          childrenList={childrenList}
          selectedId={selectedId}
          onChange={setSelectedId}
        />

        {!selected ? (
          <p className="text-muted-foreground">Select a child to view attendance.</p>
        ) : isLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : summary ? (
          <div className="space-y-4 max-w-md">
            <div className="text-center p-6 bg-accent rounded-lg border border-accent-foreground/10">
              <span className="text-4xl font-bold text-primary">{summary.percentage}%</span>
              <p className="text-sm text-muted-foreground mt-1">Overall Attendance</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="p-3 bg-card rounded border border-border flex justify-between">
                <span className="text-muted-foreground">Present</span>
                <span className="font-medium text-green-500">{summary.present}</span>
              </div>
              <div className="p-3 bg-card rounded border border-border flex justify-between">
                <span className="text-muted-foreground">Late</span>
                <span className="font-medium text-yellow-500">{summary.late}</span>
              </div>
              <div className="p-3 bg-card rounded border border-border flex justify-between">
                <span className="text-muted-foreground">Absent</span>
                <span className="font-medium text-destructive">{summary.absent}</span>
              </div>
              <div className="p-3 bg-card rounded border border-border flex justify-between">
                <span className="text-muted-foreground">Excused</span>
                <span className="font-medium text-blue-500">{summary.excused}</span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground">No attendance data yet.</p>
        )}
      </div>
    </GuardianShell>
  );
}
