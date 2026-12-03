"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

type Quiz = { id: string; title: string; pass_score: number; course_title?: string };
type Question = { id: string; stem: string; options: string[]; order: number };

export default function StudentQuizzesPage() {
  const [active, setActive] = useState<{
    quizId: string;
    attemptId: string;
    questions: Question[];
    title: string;
  } | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const { data: quizzes, isLoading, error, refetch } = useQuery({
    queryKey: ["student-quizzes"],
    queryFn: async () => {
      const res = await api.get("/v1/lms/quizzes/");
      return (res.data.results || res.data) as Quiz[];
    },
  });

  const start = async (quizId: string) => {
    try {
      const take = await api.get(`/v1/lms/quizzes/${quizId}/take/`);
      const attempt = await api.post(`/v1/lms/quizzes/${quizId}/start/`);
      setActive({
        quizId,
        attemptId: attempt.data.id,
        questions: take.data.questions || [],
        title: take.data.title,
      });
      setAnswers({});
      setResult(null);
    } catch {
      toast.error("Could not start quiz");
    }
  };

  const submit = async () => {
    if (!active) return;
    try {
      const res = await api.post(
        `/v1/lms/quizzes/${active.quizId}/attempts/${active.attemptId}/submit/`,
        { answers }
      );
      setResult({ score: res.data.score, passed: res.data.passed });
      toast.success(`Score: ${res.data.score}%`);
    } catch {
      toast.error("Submit failed");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="student-display text-3xl font-semibold md:text-4xl">Quizzes</h1>
          <p className="mt-1 text-sm text-[#5c534b]">Assessments for your courses.</p>
        </div>
        {!active ? (
          <button type="button" onClick={() => refetch()} className="student-btn-secondary h-10 px-3 text-sm">
            Refresh
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setActive(null)}
            className="student-btn-secondary h-10 px-3 text-sm"
          >
            Back to list
          </button>
        )}
      </div>

      {!active ? (
        isLoading ? (
          <p className="text-sm text-[#5c534b]">Loading…</p>
        ) : error ? (
          <p className="text-sm text-[#9c2a2a]">Failed to load quizzes.</p>
        ) : (quizzes || []).length === 0 ? (
          <div className="student-card p-8 text-center text-sm text-[#5c534b]">No quizzes yet.</div>
        ) : (
          <div className="space-y-3">
            {(quizzes || []).map((q) => (
              <div
                key={q.id}
                className="student-card flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <div>
                  <p className="font-semibold">{q.title}</p>
                  <p className="text-xs text-[#5c534b]">
                    {q.course_title || "Course"} · Pass {q.pass_score}%
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => start(q.id)}
                  className="student-btn-primary h-9 px-3 text-xs"
                >
                  Start
                </button>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          <h2 className="student-display text-2xl font-semibold">{active.title}</h2>
          {active.questions.map((q) => (
            <fieldset key={q.id} className="student-card space-y-2 p-4">
              <legend className="px-1 text-sm font-semibold">{q.stem}</legend>
              {q.options.map((opt, idx) => (
                <label key={idx} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name={q.id}
                    checked={answers[q.id] === idx}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: idx }))}
                  />
                  {opt}
                </label>
              ))}
            </fieldset>
          ))}
          {!result ? (
            <button type="button" onClick={submit} className="student-btn-primary h-10 px-4 text-sm">
              Submit
            </button>
          ) : (
            <div className="student-card p-5">
              <p className="student-display text-2xl font-semibold">
                Score {result.score}% — {result.passed ? "Passed" : "Not passed"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
