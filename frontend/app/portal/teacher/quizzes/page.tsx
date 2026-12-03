"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Quiz = {
  id: string;
  title: string;
  course_title?: string;
  pass_score: number;
  is_published: boolean;
  question_count?: number;
};

export default function TeacherQuizzesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["teacher-quizzes"],
    queryFn: async () => {
      const res = await api.get("/v1/lms/quizzes/");
      return (res.data.results || res.data) as Quiz[];
    },
  });
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="teacher-display text-3xl font-semibold md:text-4xl">Quizzes & exams</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Assessments linked to courses your students take.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>
      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load quizzes.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Title</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Course</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Pass</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Questions</th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">Published</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-[#5c534b]">
                    No quizzes yet.
                  </td>
                </tr>
              ) : (
                rows.map((row) => (
                  <tr key={row.id} className="border-t border-[#d0c4b0]">
                    <td className="px-4 py-3 font-medium">{row.title}</td>
                    <td className="px-4 py-3">{row.course_title || "—"}</td>
                    <td className="px-4 py-3">{row.pass_score}%</td>
                    <td className="px-4 py-3">{row.question_count ?? "—"}</td>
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
