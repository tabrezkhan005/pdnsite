"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function LessonsAdminPage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(false);

  const { data: courses } = useQuery({
    queryKey: ["ops-courses"],
    queryFn: async () => {
      const res = await api.get("/v1/ops/courses/");
      return res.data.results || res.data;
    },
  });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/v1/lms/lessons/", {
        title,
        course,
        body,
        is_published: published,
        order: 0,
      });
      toast.success("Lesson created");
      setTitle("");
      setBody("");
      qc.invalidateQueries({ queryKey: ["ops", "/v1/lms/lessons/"] });
    } catch {
      toast.error("Failed to create lesson");
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="rounded-xl border border-border bg-card p-4 space-y-3 max-w-xl">
        <h2 className="font-heading font-semibold">New lesson</h2>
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
        <textarea
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Published
        </label>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">
          Create lesson
        </button>
      </form>

      <AdminResourceList
        title="Lessons"
        endpoint="/v1/lms/lessons/"
        columns={[
          { key: "title", header: "Title" },
          { key: "course_title", header: "Course" },
          { key: "order", header: "Order" },
          { key: "is_published", header: "Published" },
        ]}
      />
    </div>
  );
}
