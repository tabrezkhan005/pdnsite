"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";
import api from "@/lib/api";

type Leave = {
  id: string;
  from_date: string;
  to_date: string;
  reason: string;
  status: string;
};

export default function StudentLeavePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveFrom, setLeaveFrom] = useState("");
  const [leaveTo, setLeaveTo] = useState("");

  const { data: leaves = [], isLoading, refetch } = useQuery({
    queryKey: ["student-leaves"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/leaves/");
      return (res.data.results || res.data) as Leave[];
    },
  });

  const submit = useMutation({
    mutationFn: async () => {
      const studentPk = user?.student_profile?.id;
      await api.post("/v1/attendance/leaves/", {
        from_date: leaveFrom,
        to_date: leaveTo,
        reason: leaveReason,
        ...(studentPk ? { student: studentPk } : {}),
      });
    },
    onSuccess: () => {
      toast.success("Leave request submitted");
      setLeaveReason("");
      setLeaveFrom("");
      setLeaveTo("");
      queryClient.invalidateQueries({ queryKey: ["student-leaves"] });
    },
    onError: () => toast.error("Failed to submit leave request"),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit.mutate();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="student-display text-3xl font-semibold md:text-4xl">Leave requests</h1>
          <p className="mt-1 text-sm text-[#5c534b]">
            Ask for time off — your teacher reviews pending requests.
          </p>
        </div>
        <button type="button" onClick={() => refetch()} className="student-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      <form onSubmit={onSubmit} className="student-card space-y-4 p-5">
        <h2 className="student-display text-xl font-semibold">New request</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-[#5c534b]" htmlFor="leave-from">
              From
            </label>
            <input
              id="leave-from"
              type="date"
              required
              value={leaveFrom}
              onChange={(e) => setLeaveFrom(e.target.value)}
              className="student-input px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-[#5c534b]" htmlFor="leave-to">
              To
            </label>
            <input
              id="leave-to"
              type="date"
              required
              value={leaveTo}
              onChange={(e) => setLeaveTo(e.target.value)}
              className="student-input px-3 py-2 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-[0.06em] text-[#5c534b]" htmlFor="leave-reason">
            Reason
          </label>
          <textarea
            id="leave-reason"
            required
            rows={3}
            value={leaveReason}
            onChange={(e) => setLeaveReason(e.target.value)}
            className="student-textarea px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submit.isPending}
          className="student-btn-primary h-10 px-4 text-sm"
        >
          {submit.isPending ? "Submitting…" : "Submit request"}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="student-display text-xl font-semibold">Your requests</h2>
        {isLoading ? (
          <p className="text-sm text-[#5c534b]">Loading…</p>
        ) : leaves.length === 0 ? (
          <div className="student-card p-8 text-center text-sm text-[#5c534b]">
            No leave requests yet.
          </div>
        ) : (
          leaves.map((leave) => (
            <div key={leave.id} className="student-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">
                    {leave.from_date} → {leave.to_date}
                  </p>
                  <p className="mt-1 text-sm text-[#5c534b]">{leave.reason}</p>
                </div>
                <span className="rounded-full bg-[#ede3d4] px-3 py-1 text-xs font-semibold">
                  {leave.status}
                </span>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
