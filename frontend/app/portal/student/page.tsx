"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  MessageSquareHeart,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import api from "@/lib/api";

type Session = {
  id: string;
  batch_name?: string;
  starts_at: string;
  ends_at: string;
  mode: string;
  status: string;
  meeting_url?: string;
};

type AttendanceSummary = {
  percentage?: number;
  present?: number;
  late?: number;
  absent?: number;
  excused?: number;
};

export default function StudentPortal() {
  const { user } = useAuth();
  const [joinError, setJoinError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  const name =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "Student";

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const immediate = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, []);

  const { data: summary, isLoading: summaryLoading } = useQuery<AttendanceSummary>({
    queryKey: ["attendance-summary"],
    queryFn: async () => (await api.get("/v1/attendance/summary/")).data,
  });

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["student-sessions"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/sessions/");
      const rows = res.data.results || res.data;
      return (Array.isArray(rows) ? rows : []) as Session[];
    },
  });

  const nextSession = useMemo(() => {
    if (nowMs === null) return null;
    const upcoming = sessions
      .filter((s) => s.status !== "CANCELLED")
      .sort((a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime());
    const session = upcoming.find((s) => new Date(s.ends_at).getTime() >= nowMs) || null;
    if (!session) return null;
    const starts = new Date(session.starts_at).getTime();
    const ends = new Date(session.ends_at).getTime();
    const openFrom = starts - 10 * 60 * 1000;
    return {
      id: session.id,
      batch_name: session.batch_name || "Class session",
      starts_at: session.starts_at,
      ends_at: session.ends_at,
      mode: session.mode,
      is_open: nowMs >= openFrom && nowMs <= ends && !!session.meeting_url,
    };
  }, [sessions, nowMs]);

  const handleJoin = async () => {
    if (!nextSession) return;
    setIsJoining(true);
    setJoinError("");
    try {
      const res = await api.post(`/v1/attendance/sessions/${nextSession.id}/join/`);
      if (res.data.meeting_url) window.open(res.data.meeting_url, "_blank");
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      setJoinError(
        error.response?.data?.detail ||
          "Failed to join. Join opens 10 minutes before class when a meeting link is set."
      );
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-[#d0c4b0] bg-[#f7f3ec] px-6 py-7 md:px-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(800px 260px at 0% 0%, rgba(28,40,52,.12), transparent 55%), radial-gradient(700px 240px at 100% 0%, rgba(156,42,42,.12), transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5c534b]">
              Practice desk
            </p>
            <h1 className="student-display mt-2 text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
              Namaste, {name.split(" ")[0]}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#5c534b]">
              Join class when the window opens, track attendance, practice lessons, and request leave.
            </p>
          </div>
          <Link href="/portal/student/leave" className="student-btn-secondary h-10 px-3.5 text-sm">
            Request leave
          </Link>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="student-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
              Next session
            </h2>
            <Link href="/portal/student/attendance" className="text-xs font-semibold text-[#9c2a2a] hover:underline">
              Attendance
            </Link>
          </div>
          {sessionsLoading || nowMs === null ? (
            <p className="mt-4 text-sm text-[#5c534b]">Loading next session…</p>
          ) : nextSession ? (
            <div className="mt-4 rounded-xl border border-[#d0c4b0] bg-white p-4">
              <p className="student-display text-2xl font-semibold">{nextSession.batch_name}</p>
              <p className="mt-1 text-sm text-[#5c534b]">
                {new Date(nextSession.starts_at).toLocaleString()} · {nextSession.mode}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleJoin}
                  disabled={!nextSession.is_open || isJoining}
                  className="student-btn-primary h-10 px-4 text-sm"
                >
                  {isJoining ? "Joining…" : "Join online class"}
                </button>
                {!nextSession.is_open ? (
                  <p className="text-xs text-[#5c534b]">
                    Join unlocks 10 minutes before class when a meeting link is set.
                  </p>
                ) : null}
              </div>
              {joinError ? <p className="mt-3 text-sm text-[#9c2a2a]">{joinError}</p> : null}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#5c534b]">No upcoming sessions.</p>
          )}
        </div>

        <div className="student-card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
            Attendance
          </h2>
          {summaryLoading ? (
            <p className="mt-4 text-sm text-[#5c534b]">Loading…</p>
          ) : summary ? (
            <>
              <p className="mt-3 text-4xl font-semibold tabular-nums text-[#9c2a2a]">
                {summary.percentage == null ? "—" : `${summary.percentage}%`}
              </p>
              <p className="mt-1 text-xs text-[#5c534b]">Overall</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {[
                  ["Present", summary.present],
                  ["Late", summary.late],
                  ["Absent", summary.absent],
                  ["Excused", summary.excused],
                ].map(([label, value]) => (
                  <div key={String(label)} className="rounded-lg border border-[#d0c4b0] bg-white px-3 py-2">
                    <p className="text-[11px] uppercase tracking-wide text-[#5c534b]">{label}</p>
                    <p className="font-semibold tabular-nums">{value ?? 0}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 text-sm text-[#5c534b]">No attendance data yet.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
          Quick actions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { href: "/portal/student/lessons", label: "Lessons", hint: "Practice content", icon: BookOpen },
            { href: "/portal/student/quizzes", label: "Quizzes", hint: "Take assessments", icon: ClipboardList },
            { href: "/portal/student/leave", label: "Leave", hint: "Request time off", icon: MessageSquareHeart },
            { href: "/portal/student/dues", label: "Dues", hint: "Fee balance", icon: Wallet },
            { href: "/portal/student/attendance", label: "Attendance", hint: "Full summary", icon: ClipboardCheck },
          ].map((q) => (
            <Link key={q.href} href={q.href} className="student-card p-4 transition-colors">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-[#1c2834] text-white">
                <q.icon size={15} />
              </span>
              <span className="mt-3 flex items-center gap-1 text-sm font-semibold">
                {q.label} <ArrowRight size={12} className="text-[#9c2a2a]" />
              </span>
              <span className="mt-0.5 block text-xs text-[#5c534b]">{q.hint}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
