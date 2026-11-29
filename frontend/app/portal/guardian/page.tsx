"use client";

import Link from "next/link";
import GuardianShell from "@/components/GuardianShell";
import ChildSwitcher from "@/components/ChildSwitcher";
import { useSelectedChild } from "@/hooks/useSelectedChild";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function GuardianOverviewPage() {
  const { childrenList, selectedId, setSelectedId, selected } = useSelectedChild();

  return (
    <GuardianShell>
      <div className="space-y-6">
        <ChildSwitcher
          childrenList={childrenList}
          selectedId={selectedId}
          onChange={setSelectedId}
        />

        {selected ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{selected.full_name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-muted-foreground">
                <p>Student ID: {selected.student_id || "—"}</p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/portal/guardian/attendance"
                    className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground"
                  >
                    Attendance
                  </Link>
                  <Link
                    href="/portal/guardian/dues"
                    className="rounded-md border border-border px-3 py-1.5"
                  >
                    Dues
                  </Link>
                  <Link
                    href="/portal/guardian/receipts"
                    className="rounded-md border border-border px-3 py-1.5"
                  >
                    Receipts
                  </Link>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <Link href="/portal/guardian/preferences" className="block text-primary hover:underline">
                  Notification preferences
                </Link>
                <Link href="/login" className="block text-muted-foreground hover:underline">
                  Switch account
                </Link>
              </CardContent>
            </Card>
          </div>
        ) : (
          <p className="text-muted-foreground">No students are linked to this guardian account.</p>
        )}
      </div>
    </GuardianShell>
  );
}
