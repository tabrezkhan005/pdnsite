"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Overview = {
  student: {
    id: string;
    full_name: string;
    student_id: string;
    username?: string;
    status: string;
    branch_name?: string;
    guardian_name?: string;
  };
  attendance_summary: {
    total: number;
    present: number;
    late: number;
    absent: number;
    rate_pct: number | null;
  };
  engagement: {
    attendance_rate_pct: number | null;
    online_joins_30d: number;
    quizzes_attempted: number;
    quizzes_passed: number;
    lessons_completed: number;
    attentiveness: string;
  };
  enrollments: Array<{ batch_name?: string; status: string; enrolled_on?: string }>;
  attendance: Array<{ status: string; session_starts_at?: string; note?: string }>;
  leaves: Array<{
    from_date: string;
    to_date: string;
    reason: string;
    status: string;
  }>;
  payments: Array<{ amount_paise: number; status?: string; created_at?: string; method?: string }>;
  invoices: Array<{
    invoice_number?: string;
    status: string;
    total_paise?: number;
    amount_paise?: number;
    issue_date?: string;
    id: string;
  }>;
  quiz_attempts: Array<{
    quiz_title: string;
    course?: string;
    score: number | null;
    passed: boolean | null;
  }>;
  lesson_progress: Array<{
    lesson_title: string;
    course?: string;
    status: string;
    completed_at?: string | null;
  }>;
  totals: { paid_paise: number | null; open_invoices: number };
};

const inr = (paise: number) => `₹${Math.round((paise || 0) / 100).toLocaleString("en-IN")}`;

const attentivenessLabel: Record<string, string> = {
  strong: "Strong in class",
  steady: "Steady",
  needs_attention: "Needs attention",
  unknown: "Not enough data yet",
};

export default function TeacherStudentHistoryPage() {
  const params = useParams();
  const id = String(params.id || "");

  const { data, isLoading, error, refetch } = useQuery<Overview>({
    queryKey: ["teacher-student-overview", id],
    enabled: !!id,
    queryFn: async () => (await api.get(`/v1/teacher/students/${id}/overview/`)).data,
  });

  const cards = useMemo(() => {
    if (!data) return [];
    return [
      {
        label: "Attendance",
        value:
          data.attendance_summary.rate_pct == null
            ? "—"
            : `${data.attendance_summary.rate_pct}%`,
        meta: `${data.attendance_summary.present} present · ${data.attendance_summary.absent} absent`,
      },
      {
        label: "Quizzes",
        value: `${data.engagement.quizzes_passed}/${data.engagement.quizzes_attempted}`,
        meta: "passed / attempted",
      },
      {
        label: "Lessons done",
        value: String(data.engagement.lessons_completed),
        meta: `${data.engagement.online_joins_30d} online joins (30d)`,
      },
      {
        label: "Open invoices",
        value: String(data.totals.open_invoices),
        meta:
          data.totals.paid_paise == null
            ? "Fee detail limited"
            : `${inr(data.totals.paid_paise)} collected`,
      },
    ];
  }, [data]);

  if (isLoading) return <p className="text-sm text-[#5c534b]">Loading student history…</p>;
  if (error || !data) {
    return <p className="text-sm text-[#9c2a2a]">Could not load this student (or not in your batches).</p>;
  }

  const s = data.student;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
            Student history
          </p>
          <h1 className="teacher-display mt-1 text-3xl font-semibold md:text-4xl">{s.full_name}</h1>
          <p className="mt-1 text-sm text-[#5c534b]">
            {s.student_id}
            {s.username ? ` · @${s.username}` : ""}
            {s.branch_name ? ` · ${s.branch_name}` : ""}
            {s.guardian_name ? ` · Guardian: ${s.guardian_name}` : ""}
          </p>
          <p className="mt-2 inline-flex rounded-full bg-[#ede3d4] px-3 py-1 text-xs font-semibold">
            {attentivenessLabel[data.engagement.attentiveness] || data.engagement.attentiveness}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => refetch()} className="teacher-btn-secondary h-9 px-3 text-xs">
            Refresh
          </button>
          <Link href="/portal/teacher/students" className="teacher-btn-primary h-9 px-3 text-xs">
            All students
          </Link>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="teacher-card p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#5c534b]">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold">{c.value}</p>
            <p className="mt-1 text-xs text-[#5c534b]">{c.meta}</p>
          </div>
        ))}
      </section>

      <Section title="Batches">
        <Table
          columns={["Batch", "Status", "Enrolled"]}
          rows={data.enrollments.map((e) => [
            e.batch_name || "—",
            e.status,
            e.enrolled_on ? String(e.enrolled_on).slice(0, 10) : "—",
          ])}
          empty="No enrollments."
        />
      </Section>

      <Section title="Attendance">
        <Table
          columns={["When", "Status", "Note"]}
          rows={data.attendance.map((a) => [
            a.session_starts_at ? new Date(a.session_starts_at).toLocaleString() : "—",
            a.status,
            a.note || "—",
          ])}
          empty="No attendance yet."
        />
      </Section>

      <Section title="Leave history">
        <Table
          columns={["From", "To", "Status", "Reason"]}
          rows={(data.leaves || []).map((lv) => [
            String(lv.from_date).slice(0, 10),
            String(lv.to_date).slice(0, 10),
            lv.status,
            lv.reason || "—",
          ])}
          empty="No leave requests."
        />
      </Section>

      <Section title="Quizzes & exams">
        <Table
          columns={["Quiz", "Course", "Score", "Result"]}
          rows={data.quiz_attempts.map((q) => [
            q.quiz_title,
            q.course || "—",
            q.score == null ? "—" : `${q.score}%`,
            q.passed == null ? "In progress" : q.passed ? "Passed" : "Failed",
          ])}
          empty="No quiz attempts yet."
        />
      </Section>

      <Section title="Lessons & assignments">
        <Table
          columns={["Lesson", "Course", "Status", "Completed"]}
          rows={data.lesson_progress.map((lp) => [
            lp.lesson_title,
            lp.course || "—",
            lp.status,
            lp.completed_at ? new Date(lp.completed_at).toLocaleDateString() : "—",
          ])}
          empty="No lesson progress yet."
        />
      </Section>

      {data.payments.length > 0 || data.invoices.length > 0 ? (
        <>
          <Section title="Payments">
            <Table
              columns={["When", "Amount", "Status", "Method"]}
              rows={data.payments.map((p) => [
                p.created_at ? new Date(p.created_at).toLocaleString() : "—",
                inr(p.amount_paise),
                p.status || "—",
                p.method || "—",
              ])}
              empty="No payments."
            />
          </Section>
          <Section title="Invoices">
            <Table
              columns={["Invoice", "Status", "Amount", "Issued"]}
              rows={data.invoices.map((inv) => [
                inv.invoice_number || inv.id.slice(0, 8),
                inv.status,
                inr(inv.total_paise ?? inv.amount_paise ?? 0),
                inv.issue_date ? String(inv.issue_date).slice(0, 10) : "—",
              ])}
              empty="No invoices."
            />
          </Section>
        </>
      ) : null}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="teacher-display text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Table({
  columns,
  rows,
  empty,
}: {
  columns: string[];
  rows: string[][];
  empty: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
      <table className="w-full text-sm">
        <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
          <tr>
            {columns.map((c) => (
              <th key={c} className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.04em]">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-[#5c534b]">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr key={i} className="border-t border-[#d0c4b0]">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
