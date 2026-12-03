"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function QuizzesAdminPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [passScore, setPassScore] = useState(60);
  const [quizId, setQuizId] = useState("");
  const [stem, setStem] = useState("");
  const [optionsText, setOptionsText] = useState("Option A\nOption B\nOption C\nOption D");
  const [correctIndex, setCorrectIndex] = useState(0);

  const { data: courses } = useQuery({
    queryKey: ["ops-courses"],
    queryFn: async () => {
      const res = await api.get("/v1/ops/courses/");
      return res.data.results || res.data;
    },
  });

  const createQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/v1/lms/quizzes/", {
        title,
        course,
        pass_score: passScore,
        is_published: true,
      });
      setQuizId(res.data.id);
      toast.success("Quiz created — add questions below");
      qc.invalidateQueries({ queryKey: ["ops", "/v1/lms/quizzes/"] });
    } catch {
      toast.error("Failed to create quiz");
    }
  };

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizId) {
      toast.error("Create a quiz first");
      return;
    }
    const options = optionsText.split("\n").map((s) => s.trim()).filter(Boolean);
    try {
      await api.post("/v1/lms/questions/", {
        quiz: quizId,
        stem,
        options,
        correct_index: correctIndex,
        order: 0,
      });
      toast.success("Question added");
      setStem("");
    } catch {
      toast.error("Failed to add question");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={createQuiz} className="rounded-xl border border-border bg-card p-4 space-y-3 max-w-xl">
        <h2 className="font-heading font-semibold">New quiz</h2>
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <select
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={course}
          onChange={(e) => setCourse(e.target.value)}
          required
        >
          <option value="">Course…</option>
          {(courses || []).map((c: { id: string; title: string }) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <label className="block text-sm">
          Pass score %
          <input
            type="number"
            min={0}
            max={100}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            value={passScore}
            onChange={(e) => setPassScore(Number(e.target.value))}
          />
        </label>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">
          Create quiz
        </button>
      </form>

      <form onSubmit={addQuestion} className="rounded-xl border border-border bg-card p-4 space-y-3 max-w-xl">
        <h2 className="font-heading font-semibold">Add MCQ</h2>
        <input
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Quiz UUID (auto-filled after create)"
          value={quizId}
          onChange={(e) => setQuizId(e.target.value)}
          required
        />
        <textarea
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Question stem"
          value={stem}
          onChange={(e) => setStem(e.target.value)}
          required
        />
        <textarea
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="One option per line"
          value={optionsText}
          onChange={(e) => setOptionsText(e.target.value)}
          rows={4}
        />
        <label className="block text-sm">
          Correct option index (0-based)
          <input
            type="number"
            min={0}
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            value={correctIndex}
            onChange={(e) => setCorrectIndex(Number(e.target.value))}
          />
        </label>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">
          Add question
        </button>
      </form>

      <AdminResourceList
        title="Quizzes"
        endpoint="/v1/lms/quizzes/"
        columns={[
          { key: "title", header: "Title" },
          { key: "course_title", header: "Course" },
          { key: "pass_score", header: "Pass %" },
          { key: "question_count", header: "Questions" },
          { key: "is_published", header: "Published" },
        ]}
      />
    </div>
  );
}
