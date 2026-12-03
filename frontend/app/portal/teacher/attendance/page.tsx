"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

type Session = {
  id: string;
  batch: string;
  batch_name?: string;
  starts_at: string;
  ends_at: string;
  mode: string;
  status: string;
};

type RosterItem = {
  student_id: string;
  student_name: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" | null;
  note: string;
};

function AttendanceInner() {
  const search = useSearchParams();
  const preset = search.get("session");
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(preset);
  const [edits, setEdits] = useState<Record<string, RosterItem>>({});

  const { data: sessions, isLoading: sessionsLoading } = useQuery<Session[]>({
    queryKey: ["teacher-sessions"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/sessions/");
      const rows = res.data.results || res.data;
      return Array.isArray(rows) ? rows : [];
    },
  });

  useEffect(() => {
    if (preset) setSelectedId(preset);
  }, [preset]);

  useEffect(() => {
    if (!selectedId && sessions?.length) setSelectedId(sessions[0].id);
  }, [sessions, selectedId]);

  const selectedSession = sessions?.find((s) => s.id === selectedId) || null;

  const { data: roster, isLoading: rosterLoading } = useQuery<RosterItem[]>({
    queryKey: ["session-roster", selectedId],
    queryFn: async () => (await api.get(`/v1/attendance/sessions/${selectedId}/roster/`)).data,
    enabled: !!selectedId,
  });

  useEffect(() => {
    if (!roster) return;
    const next: Record<string, RosterItem> = {};
    roster.forEach((r) => {
      next[r.student_id] = { ...r };
    });
    setEdits(next);
  }, [roster]);

  const submitAttendance = useMutation({
    mutationFn: async () => {
      if (!selectedId) return;
      const attendances = Object.values(edits).filter((e) => e.status !== null);
      await api.post(`/v1/attendance/sessions/${selectedId}/bulk_mark/`, { attendances });
    },
    onSuccess: () => {
      toast.success("Attendance saved");
      queryClient.invalidateQueries({ queryKey: ["session-roster", selectedId] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || "Failed to save attendance");
    },
  });

  const setStatus = (studentId: string, status: RosterItem["status"]) => {
    setEdits((prev) => ({ ...prev, [studentId]: { ...prev[studentId], status } }));
  };
  const setNote = (studentId: string, note: string) => {
    setEdits((prev) => ({ ...prev, [studentId]: { ...prev[studentId], note } }));
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">Sessions</h2>
        {sessionsLoading ? (
          <p className="text-sm text-[#5c534b]">Loading…</p>
        ) : (sessions || []).length === 0 ? (
          <p className="text-sm text-[#5c534b]">No sessions found.</p>
        ) : (
          <div className="space-y-2">
            {(sessions || []).map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => setSelectedId(session.id)}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  selectedId === session.id
                    ? "border-[#16120f] bg-[#f7f3ec]"
                    : "border-[#d0c4b0] bg-white hover:border-[#16120f]"
                }`}
              >
                <p className="text-sm font-semibold">{session.batch_name || "Batch session"}</p>
                <p className="mt-1 text-xs text-[#5c534b]">
                  {new Date(session.starts_at).toLocaleString()}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-[#9c2a2a]">
                  {session.mode} · {session.status}
                </p>
              </button>
            ))}
          </div>
        )}
      </aside>

      <section className="teacher-card flex min-h-[60vh] flex-col overflow-hidden">
        {selectedSession ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d0c4b0] px-4 py-3">
              <div>
                <h1 className="teacher-display text-2xl font-semibold">
                  {selectedSession.batch_name || "Class roster"}
                </h1>
                <p className="text-xs text-[#5c534b]">
                  {new Date(selectedSession.starts_at).toLocaleString()} →{" "}
                  {new Date(selectedSession.ends_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={() => submitAttendance.mutate()}
                disabled={submitAttendance.isPending}
                className="teacher-btn-primary h-10 px-4 text-sm disabled:opacity-60"
              >
                {submitAttendance.isPending ? "Saving…" : "Save attendance"}
              </button>
            </div>
            <div className="flex-1 space-y-3 overflow-auto p-4">
              {rosterLoading ? (
                <p className="text-sm text-[#5c534b]">Loading roster…</p>
              ) : (roster || []).length === 0 ? (
                <p className="text-sm text-[#5c534b]">No students enrolled in this batch.</p>
              ) : (
                (roster || []).map((student) => {
                  const edit = edits[student.student_id];
                  if (!edit) return null;
                  return (
                    <div
                      key={student.student_id}
                      className="rounded-xl border border-[#d0c4b0] bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold">{student.student_name}</p>
                          <Link
                            href={`/portal/teacher/students/${student.student_id}`}
                            className="text-xs font-semibold text-[#9c2a2a] hover:underline"
                          >
                            View history
                          </Link>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2" role="group">
                        {(["PRESENT", "LATE", "ABSENT", "EXCUSED"] as const).map((status) => (
                          <button
                            key={status}
                            type="button"
                            aria-pressed={edit.status === status}
                            onClick={() => setStatus(student.student_id, status)}
                            className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                              edit.status === status
                                ? status === "PRESENT"
                                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                                  : status === "LATE"
                                    ? "border-amber-600 bg-amber-50 text-amber-800"
                                    : status === "ABSENT"
                                      ? "border-red-600 bg-red-50 text-red-800"
                                      : "border-sky-600 bg-sky-50 text-sky-800"
                                : "border-[#d0c4b0] bg-[#f7f3ec] text-[#5c534b]"
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                      <input
                        className="mt-3 w-full rounded-md border border-[#d0c4b0] bg-[#f7f3ec] px-3 py-2 text-sm outline-none focus:border-[#16120f]"
                        placeholder="Note (optional)"
                        value={edit.note || ""}
                        onChange={(e) => setNote(student.student_id, e.target.value)}
                      />
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <div className="grid flex-1 place-items-center p-8 text-sm text-[#5c534b]">
            Select a session to mark attendance
          </div>
        )}
      </section>
    </div>
  );
}

export default function TeacherAttendancePage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#5c534b]">Loading attendance…</p>}>
      <AttendanceInner />
    </Suspense>
  );
}
