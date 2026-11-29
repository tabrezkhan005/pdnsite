"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import FeesDuesPanel from "@/components/FeesDuesPanel";

export default function StudentDuesPage() {
  const { user, logout } = useAuth();
  const studentId = user?.student_profile?.id;

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card p-4 flex justify-between items-center shadow-sm">
        <h1 className="text-2xl font-heading font-bold text-primary">Fee Dues</h1>
        <div className="flex items-center gap-4">
          <Link href="/portal/student" className="text-sm font-medium text-primary hover:underline">
            Dashboard
          </Link>
          <button onClick={logout} className="text-sm font-medium text-destructive hover:underline">
            Logout
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-6">
        <FeesDuesPanel studentId={studentId} />
      </main>
    </div>
  );
}
