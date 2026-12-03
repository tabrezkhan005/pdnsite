"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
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
    joined_on?: string;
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
  enrollments: Array<{
    id: string;
    batch_name?: string;
    status: string;
    enrolled_on?: string;
  }>;
  attendance: Array<{
    id: string;
    status: string;
    session_starts_at?: string;
    note?: string;
  }>;
  payments: Array<{
    id: string;
    amount_paise: number;
    status?: string;
    created_at?: string;
    method?: string;
  }>;
  invoices: Array<{
    id: string;
    invoice_number?: string;
    status: string;
    total_paise?: number;
    amount_paise?: number;
    issue_date?: string;
  }>;
  quiz_attempts: Array<{
    id: string;
    quiz_title: string;
    course?: string;
    score: number | null;
    passed: boolean | null;
    submitted_at?: string | null;
  }>;
  lesson_progress: Array<{
    id: string;
    lesson_title: string;
    course?: string;
    status: string;
    completed_at?: string | null;
  }>;
  totals: { paid_paise: number; open_invoices: number };
};

const inr = (paise: number) =>
  `₹${Math.round((paise || 0) / 100).toLocaleString("en-IN")}`;

const attentivenessLabel: Record<string, string> = {
  strong: "Strong in class",
  steady: "Steady",
  needs_attention: "Needs attention",
  unknown: "Not enough data yet",
};

export default function StudentDetailPage() {
  const params = useParams();
  const id = String(params.id || "");
  const [newPassword, setNewPassword] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const { data, isLoading, error, refetch } = useQuery<Overview>({
    queryKey: ["ops-student-overview", id],
    enabled: !!id,
    queryFn: async () => (await api.get(`/v1/ops/students/${id}/overview/`)).data,
  });

  const s = data?.student;
  const eng = data?.engagement;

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
        label: "Fees paid",
        value: inr(data.totals.paid_paise),
        meta: `${data.totals.open_invoices} open invoice(s)`,
      },
      {
        label: "Quizzes",
        value: `${data.engagement.quizzes_passed}/${data.engagement.quizzes_attempted}`,
        meta: "passed / attempted",
      },
      {
        label: "Lessons",
        value: String(data.engagement.lessons_completed),
        meta: `${data.engagement.online_joins_30d} online joins (30d)`,
      },
    ];
  }, [data]);

  const resetPassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Use at least 6 characters");
      return;
    }
    setSavingPw(true);
    try {
      await api.post(`/v1/ops/students/${id}/set-password/`, { password: newPassword });
      toast.success("Password updated");
      setNewPassword("");
    } catch (err: unknown) {
      const error = err as { response?: { data?: unknown } };
      toast.error(JSON.stringify(error.response?.data || "Failed"));
    } finally {
      setSavingPw(false);
    }
  };

  if (isLoading) {
    return <p className="text-sm text-[#5a5048]">Loading student history…</p>;
  }
  if (error || !data || !s) {
    return <p className="text-sm text-[#9c2a2a]">Could not load this student.</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#7a6f64]">
            Student record
          </p>
          <h1
            className="mt-1 text-3xl font-bold tracking-tight text-[#1c1410]"
            style={{ fontFamily: "var(--font-admin-display), 'Cormorant Garamond', Georgia, serif" }}
          >
            {s.full_name}
          </h1>
          <p className="mt-1 text-sm text-[#5a5048]">
            {s.student_id}
            {s.username ? ` · @${s.username}` : ""}
            {s.branch_name ? ` · ${s.branch_name}` : ""}
            {s.guardian_name ? ` · Guardian: ${s.guardian_name}` : ""}
          </p>
          <p className="mt-2 inline-flex rounded-full bg-[#ede3d4] px-3 py-1 text-xs font-semibold text-[#1c1410]">
            {attentivenessLabel[eng?.attentiveness || "unknown"] || eng?.attentiveness}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-full border border-[#d9cdba] bg-[#fffbf5] px-3.5 py-1.5 text-sm font-medium"
          >
            Refresh
          </button>
          <Link
            href="/portal/admin/students"
            className="rounded-full bg-[#1c1410] px-3.5 py-1.5 text-sm font-medium text-[#f7f1e8]"
          >
            All students
          </Link>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl border border-[#d9cdba] bg-[#fffbf5] px-4 py-4 shadow-[0_18px_40px_-28px_rgba(28,20,16,.35)]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#7a6f64]">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#1c1410]">{c.value}</p>
            <p className="mt-1 text-xs text-[#5a5048]">{c.meta}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#d9cdba] bg-[#fffbf5] p-4">
        <h2 className="text-sm font-semibold text-[#1c1410]">Portal password</h2>
        <p className="mt-1 text-xs text-[#5a5048]">Reset the student’s login password.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className="min-w-[200px] flex-1 rounded-xl border border-[#d9cdba] bg-[#f7f1e8] px-3 py-2 text-sm outline-none focus:border-[#9c2a2a]"
            type="text"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <button
            type="button"
            disabled={savingPw}
            onClick={resetPassword}
            className="rounded-full bg-[#9c2a2a] px-4 py-2 text-sm font-semibold text-[#f7f1e8] disabled:opacity-60"
          >
            {savingPw ? "Saving…" : "Update password"}
          </button>
        </div>
      </section>

      <Section title="Batches">
        <SimpleTable
          columns={["Batch", "Status", "Enrolled"]}
          rows={data.enrollments.map((e) => [
            e.batch_name || "—",
            e.status,
            e.enrolled_on ? String(e.enrolled_on).slice(0, 10) : "—",
          ])}
          empty="No batch enrollments yet."
        />
      </Section>

      <Section title="Attendance history">
        <SimpleTable
          columns={["When", "Status", "Note"]}
          rows={data.attendance.map((a) => [
            a.session_starts_at ? new Date(a.session_starts_at).toLocaleString() : "—",
            a.status,
            a.note || "—",
          ])}
          empty="No attendance marked yet."
        />
      </Section>

      <Section title="Payments">
        <SimpleTable
          columns={["When", "Amount", "Status", "Method"]}
          rows={data.payments.map((p) => [
            p.created_at ? new Date(p.created_at).toLocaleString() : "—",
            inr(p.amount_paise),
            p.status || "—",
            p.method || "—",
          ])}
          empty="No payments recorded."
        />
      </Section>

      <Section title="Invoices">
        <SimpleTable
          columns={["Invoice", "Status", "Amount", "Issued"]}
          rows={data.invoices.map((inv) => [
            inv.invoice_number || inv.id.slice(0, 8),
            inv.status,
            inr(inv.total_paise ?? inv.amount_paise ?? 0),
            inv.issue_date ? String(inv.issue_date).slice(0, 10) : "—",
          ])}
          empty="No invoices yet."
        />
      </Section>

      <Section title="Quizzes & exams">
        <SimpleTable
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
        <SimpleTable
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
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2
        className="text-xl font-semibold text-[#1c1410]"
        style={{ fontFamily: "var(--font-admin-display), 'Cormorant Garamond', Georgia, serif" }}
      >
        {title}
      </h2>
      {children}
    </section>
  );
}

function SimpleTable({
  columns,
  rows,
  empty,
}: {
  columns: string[];
  rows: string[][];
  empty: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#d9cdba] bg-[#fffbf5]">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#ede3d4]/50 text-left text-[#5a5048]">
            <tr>
              {columns.map((c) => (
                <th key={c} className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.04em]">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-[#5a5048]">
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr key={i} className="border-t border-[#e8dfd2]">
                  {row.map((cell, j) => (
                    <td key={j} className="px-4 py-3 text-[#1c1410]">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
