"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

type Leave = {
  id: string;
  student?: string;
  student_name?: string;
  from_date: string;
  to_date: string;
  reason: string;
  status: string;
};

export default function TeacherLeavesPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"PENDING" | "ALL">("PENDING");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["teacher-leaves"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/leaves/");
      return (res.data.results || res.data) as Leave[];
    },
  });

  const decide = useMutation({
    mutationFn: async ({ id, action }: { id: string; action: "approve" | "reject" }) => {
      await api.post(`/v1/attendance/leaves/${id}/${action}/`);
    },
    onSuccess: (_d, vars) => {
      toast.success(vars.action === "approve" ? "Leave approved" : "Leave rejected");
      queryClient.invalidateQueries({ queryKey: ["teacher-leaves"] });
      queryClient.invalidateQueries({ queryKey: ["teacher-dashboard"] });
    },
    onError: (err: unknown) => {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || "Action failed");
    },
  });

  const rows = useMemo(() => {
    const all = Array.isArray(data) ? data : [];
    return filter === "PENDING" ? all.filter((l) => l.status === "PENDING") : all;
  }, [data, filter]);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="teacher-display text-3xl font-semibold md:text-4xl">Leave requests</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Approve or reject leave for students in your batches.</p>
        </div>
        <div className="flex gap-2">
          <div className="inline-flex overflow-hidden rounded-md border border-[#d0c4b0] bg-white">
            {(["PENDING", "ALL"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`h-10 px-3 text-xs font-semibold ${
                  filter === f ? "bg-[#1c2834] text-white" : "text-[#5c534b]"
                }`}
              >
                {f === "PENDING" ? "Pending" : "All"}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3 text-sm">
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load leave requests.</p>
      ) : (
        <div className="space-y-3">
          {rows.length === 0 ? (
            <div className="teacher-card p-8 text-center text-sm text-[#5c534b]">
              {filter === "PENDING" ? "No pending leave requests." : "No leave requests."}
            </div>
          ) : (
            rows.map((leave) => (
              <div key={leave.id} className="teacher-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {leave.student ? (
                        <Link
                          href={`/portal/teacher/students/${leave.student}`}
                          className="hover:underline"
                        >
                          {leave.student_name || "Student"}
                        </Link>
                      ) : (
                        leave.student_name || "Student"
                      )}
                    </p>
                    <p className="mt-1 text-xs text-[#5c534b]">
                      {leave.from_date} → {leave.to_date} · {leave.status}
                    </p>
                    <p className="mt-2 text-sm">{leave.reason}</p>
                  </div>
                  {leave.status === "PENDING" ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="teacher-btn-primary h-9 px-3 text-xs"
                        disabled={decide.isPending}
                        onClick={() => decide.mutate({ id: leave.id, action: "approve" })}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="teacher-btn-secondary h-9 px-3 text-xs"
                        disabled={decide.isPending}
                        onClick={() => decide.mutate({ id: leave.id, action: "reject" })}
                      >
                        Reject
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
