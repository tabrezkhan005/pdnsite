"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Student = {
  id: string;
  full_name: string;
  student_id: string;
  username?: string;
  branch_name?: string;
  status: string;
  guardian_name?: string;
};

type Batch = { id: string; name: string };

function StudentsInner() {
  const router = useRouter();
  const search = useSearchParams();
  const batchParam = search.get("batch") || "";
  const [q, setQ] = useState("");
  const [batch, setBatch] = useState(batchParam);

  useEffect(() => {
    setBatch(batchParam);
  }, [batchParam]);

  const { data: batches } = useQuery({
    queryKey: ["teacher-batches"],
    queryFn: async () => {
      const res = await api.get("/v1/teacher/batches/");
      return (res.data.results || res.data) as Batch[];
    },
  });

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["teacher-students", q, batch],
    queryFn: async () => {
      const res = await api.get("/v1/teacher/students/", {
        params: {
          ...(q ? { search: q } : {}),
          ...(batch ? { batch } : {}),
        },
      });
      return (res.data.results || res.data) as Student[];
    },
  });

  const rows = Array.isArray(data) ? data : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="teacher-display text-3xl font-semibold md:text-4xl">My students</h1>
          <p className="mt-1 text-sm text-[#5c534b]">
            Students in your batches — open any row for full history.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={batch}
            onChange={(e) => {
              const v = e.target.value;
              setBatch(v);
              const url = v
                ? `/portal/teacher/students?batch=${v}`
                : "/portal/teacher/students";
              router.replace(url);
            }}
            className="rounded-md border border-[#d0c4b0] bg-[#f7f3ec] px-3 py-2 text-sm outline-none focus:border-[#16120f]"
          >
            <option value="">All batches</option>
            {(batches || []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or ID…"
            className="rounded-md border border-[#d0c4b0] bg-[#f7f3ec] px-3 py-2 text-sm outline-none focus:border-[#16120f]"
          />
          <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3 text-sm">
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load students.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Name</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">ID</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Branch</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Status</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Guardian</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#5c534b]">
                    No students in your batches yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr
                    key={row.id}
                    className="cursor-pointer border-t border-[#d0c4b0] hover:bg-white"
                    onClick={() => router.push(`/portal/teacher/students/${row.id}`)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/portal/teacher/students/${row.id}`);
                      }
                    }}
                  >
                    <td className="px-4 py-3 font-medium">{row.full_name}</td>
                    <td className="px-4 py-3">{row.student_id}</td>
                    <td className="px-4 py-3">{row.branch_name || "—"}</td>
                    <td className="px-4 py-3">{row.status}</td>
                    <td className="px-4 py-3">{row.guardian_name || "—"}</td>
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

export default function TeacherStudentsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-[#5c534b]">Loading students…</p>}>
      <StudentsInner />
    </Suspense>
  );
}
