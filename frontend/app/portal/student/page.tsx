"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

type Session = {
  id: string;
  batch: string;
  batch_name?: string;
  starts_at: string;
  ends_at: string;
  mode: string;
  status: string;
  meeting_url?: string;
};

export default function StudentPortal() {
  const { user, logout } = useAuth();
  const [joinError, setJoinError] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveFrom, setLeaveFrom] = useState("");
  const [leaveTo, setLeaveTo] = useState("");
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    const immediate = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(id);
    };
  }, []);

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["attendance-summary"],
    queryFn: async () => {
      const res = await api.get("/v1/attendance/summary/");
      return res.data;
    },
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
    const session =
      upcoming.find((s) => new Date(s.ends_at).getTime() >= nowMs) || null;
    if (!session) return null;
    const starts = new Date(session.starts_at).getTime();
    const ends = new Date(session.ends_at).getTime();
    const openFrom = starts - 10 * 60 * 1000;
    return {
      id: session.id,
      batch_name: session.batch_name || "Class session",
      starts_at: session.starts_at,
      ends_at: session.ends_at,
      is_open: nowMs >= openFrom && nowMs <= ends && !!session.meeting_url,
    };
  }, [sessions, nowMs]);

  const handleJoin = async () => {
    if (!nextSession) return;
    setIsJoining(true);
    setJoinError("");
    try {
      const res = await api.post(`/v1/attendance/sessions/${nextSession.id}/join/`);
      if (res.data.meeting_url) {
        window.open(res.data.meeting_url, "_blank");
      }
    } catch (err) {
      const error = err as { response?: { data?: { detail?: string } } };
      setJoinError(
        error.response?.data?.detail ||
          "Failed to join session. Please ensure you are within the 10 minute window."
      );
    } finally {
      setIsJoining(false);
    }
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const studentPk = user?.student_profile?.id;
      await api.post("/v1/attendance/leaves/", {
        from_date: leaveFrom,
        to_date: leaveTo,
        reason: leaveReason,
        ...(studentPk ? { student: studentPk } : {}),
      });
      toast.success("Leave request submitted");
      setLeaveReason("");
      setLeaveFrom("");
      setLeaveTo("");
    } catch {
      toast.error("Failed to submit leave request");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card p-4 flex justify-between items-center shadow-sm">
        <h1 className="text-2xl font-heading font-bold text-primary">Student Dashboard</h1>
        <div className="flex items-center gap-4 flex-wrap justify-end">
          <span className="text-sm text-muted-foreground">Welcome, {user.first_name}</span>
          <Link href="/portal/student/dues" className="text-sm font-medium text-primary hover:underline">
            Dues
          </Link>
          <Link
            href="/portal/student/preferences"
            className="text-sm font-medium text-primary hover:underline"
          >
            Preferences
          </Link>
          <button onClick={logout} className="text-sm font-medium text-destructive hover:underline">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <section className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <h2 className="text-xl font-heading font-semibold mb-4">Next Session</h2>
            {sessionsLoading || nowMs === null ? (
              <p className="text-muted-foreground">Loading next session...</p>
            ) : nextSession ? (
              <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div>
                  <h3 className="font-medium text-lg">{nextSession.batch_name}</h3>
                  <p className="text-muted-foreground text-sm">
                    {new Date(nextSession.starts_at).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={handleJoin}
                  disabled={!nextSession.is_open || isJoining}
                  className="px-6 py-2 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 disabled:opacity-50 transition-all shadow-md hover:shadow-lg"
                >
                  {isJoining ? "Joining..." : "Join Online Class"}
                </button>
              </div>
            ) : (
              <p className="text-muted-foreground">No upcoming sessions.</p>
            )}
            {joinError && <p className="text-destructive text-sm mt-3">{joinError}</p>}
          </section>

          <section className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <h2 className="text-xl font-heading font-semibold mb-4">Request Leave</h2>
            <form onSubmit={handleLeaveSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="leave-from">
                    From Date
                  </label>
                  <input
                    id="leave-from"
                    type="date"
                    value={leaveFrom}
                    onChange={(e) => setLeaveFrom(e.target.value)}
                    required
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="leave-to">
                    To Date
                  </label>
                  <input
                    id="leave-to"
                    type="date"
                    value={leaveTo}
                    onChange={(e) => setLeaveTo(e.target.value)}
                    required
                    className="w-full rounded-md border border-input bg-background px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="leave-reason">
                  Reason
                </label>
                <textarea
                  id="leave-reason"
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  required
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  rows={3}
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md font-medium hover:bg-secondary/80 transition-colors"
              >
                Submit Request
              </button>
            </form>
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-card rounded-xl p-6 border border-border shadow-sm">
            <h2 className="text-xl font-heading font-semibold mb-4">Attendance</h2>
            {summaryLoading ? (
              <div className="animate-pulse flex space-x-4">
                <div className="flex-1 space-y-4 py-1">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded" />
                    <div className="h-4 bg-muted rounded w-5/6" />
                  </div>
                </div>
              </div>
            ) : summary ? (
              <div className="space-y-4">
                <div className="text-center p-6 bg-accent rounded-lg border border-accent-foreground/10">
                  <span className="text-4xl font-bold text-primary">{summary.percentage}%</span>
                  <p className="text-sm text-muted-foreground mt-1">Overall Attendance</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="p-3 bg-background rounded border border-border flex justify-between">
                    <span className="text-muted-foreground">Present</span>
                    <span className="font-medium text-green-500">{summary.present}</span>
                  </div>
                  <div className="p-3 bg-background rounded border border-border flex justify-between">
                    <span className="text-muted-foreground">Late</span>
                    <span className="font-medium text-yellow-500">{summary.late}</span>
                  </div>
                  <div className="p-3 bg-background rounded border border-border flex justify-between">
                    <span className="text-muted-foreground">Absent</span>
                    <span className="font-medium text-destructive">{summary.absent}</span>
                  </div>
                  <div className="p-3 bg-background rounded border border-border flex justify-between">
                    <span className="text-muted-foreground">Excused</span>
                    <span className="font-medium text-blue-500">{summary.excused}</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No data available.</p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
