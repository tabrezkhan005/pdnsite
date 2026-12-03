"use client";

import { useAuth } from "@/components/AuthProvider";
import FeesDuesPanel from "@/components/FeesDuesPanel";

export default function StudentDuesPage() {
  const { user } = useAuth();
  const studentId = user?.student_profile?.id;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="student-display text-3xl font-semibold md:text-4xl">Fee dues</h1>
        <p className="mt-1 text-sm text-[#5c534b]">
          Outstanding invoices for your enrollment. Guardians can pay from their portal too.
        </p>
      </div>
      {studentId ? (
        <FeesDuesPanel studentId={studentId} variant="student" />
      ) : (
        <p className="text-sm text-[#5c534b]">No student profile linked.</p>
      )}
    </div>
  );
}
