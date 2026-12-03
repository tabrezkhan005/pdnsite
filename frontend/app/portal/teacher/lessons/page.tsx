"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Lesson = {
  id: string;
  title: string;
  course_title?: string;
  is_published: boolean;
  order: number;
};

export default function TeacherLessonsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["teacher-lessons"],
    queryFn: async () => {
      const res = await api.get("/v1/lms/lessons/");
      return (res.data.results || res.data) as Lesson[];
    },
  });
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="teacher-display text-3xl font-semibold md:text-4xl">Lessons</h1>
          <p className="mt-1 text-sm text-[#5c534b]">LMS practice content available to your students.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>
      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load lessons.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Title</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Course</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Published</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-10 text-center text-[#5c534b]">
                    No lessons yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-t border-[#d0c4b0]">
                    <td className="px-4 py-3 font-medium">{row.title}</td>
                    <td className="px-4 py-3">{row.course_title || "—"}</td>
                    <td className="px-4 py-3">{row.is_published ? "Yes" : "Draft"}</td>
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
