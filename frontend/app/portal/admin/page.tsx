"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { isDemoMode } from "@/lib/demo";

export default function AdminPortal() {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card p-4 flex justify-between items-center shadow-sm">
        <h1 className="text-2xl font-heading font-bold text-primary">Admin Dashboard</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">Welcome, Admin {user.last_name}</span>
          <button onClick={logout} className="text-sm font-medium text-destructive hover:underline">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <section className="bg-card rounded-xl p-6 border border-border shadow-sm">
          <h2 className="text-xl font-heading font-semibold mb-2">Operations</h2>
          <p className="text-muted-foreground mb-6">
            Use Django admin for audit logs and attendance overrides outside the edit window.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors">
              <h3 className="font-medium text-lg mb-1">Audit Logs</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Review manual edits and attendance overrides in the admin console.
              </p>
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") || "http://localhost:8000"}/admin/accounts/auditlog/`}
                className="inline-block px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80"
              >
                Open Audit Logs
              </a>
            </div>

            <div className="p-6 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors">
              <h3 className="font-medium text-lg mb-1">Attendance Admin</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Admins can override attendance in the teacher portal or via Django admin.
              </p>
              <Link
                href="/portal/teacher"
                className="inline-block px-4 py-2 bg-secondary text-secondary-foreground rounded-md text-sm font-medium hover:bg-secondary/80"
              >
                Open Teacher Portal
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-card rounded-xl p-6 border border-border shadow-sm">
          <h2 className="text-xl font-heading font-semibold mb-2">Communications & Certificates</h2>
          <p className="text-muted-foreground mb-6">
            Manage student notifications, mass broadcasts, and verified course certificates.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-6 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors">
              <h3 className="font-medium text-lg mb-1">Broadcasts</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Send announcements and marketing campaigns to specific student segments.
              </p>
              <Link
                href="/portal/admin/broadcasts"
                className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
              >
                Manage Broadcasts
              </Link>
            </div>

            <div className="p-6 rounded-lg border border-border bg-background hover:border-primary/50 transition-colors">
              <h3 className="font-medium text-lg mb-1">Certificates</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Issue verifiable PDF certificates for course completions.
              </p>
              <Link
                href="/portal/admin/certificates"
                className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90"
              >
                Issue Certificates
              </Link>
            </div>

            {isDemoMode && (
              <div className="p-6 rounded-lg border border-[#c9a227]/50 bg-[#fff8e7]/40 hover:border-[#c9a227] transition-colors">
                <h3 className="font-medium text-lg mb-1">Demo outbox</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Staging only — view fake messages and OTP codes (no real sends).
                </p>
                <Link
                  href="/portal/admin/demo-outbox"
                  className="inline-block px-4 py-2 bg-[#7a5c12] text-[#fff8e7] rounded-md text-sm font-medium hover:opacity-90"
                >
                  Open Demo Outbox
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
