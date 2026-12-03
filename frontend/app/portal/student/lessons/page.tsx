"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Lesson = {
  id: string;
  title: string;
  body: string;
  media_url: string;
  course_title: string;
};

export default function StudentLessonsPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["student-lessons"],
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
          <h1 className="student-display text-3xl font-semibold md:text-4xl">Lessons</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Practice content for your courses.</p>
        </div>
        <button type="button" onClick={() => refetch()} className="student-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load lessons.</p>
      ) : rows.length === 0 ? (
        <div className="student-card p-8 text-center text-sm text-[#5c534b]">No lessons yet.</div>
      ) : (
        <div className="space-y-3">
          {rows.map((lesson) => (
            <article key={lesson.id} className="student-card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                {lesson.course_title || "Course"}
              </p>
              <h2 className="student-display mt-1 text-2xl font-semibold">{lesson.title}</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#16120f]">
                {lesson.body}
              </p>
              {lesson.media_url ? (
                <a
                  href={lesson.media_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex text-sm font-semibold text-[#9c2a2a] hover:underline"
                >
                  Open media
                </a>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
