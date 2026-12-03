"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Attendance"
      endpoint="/v1/ops/attendance/"
      columns={[
    { key: "student_name", header: "student_name" },
    { key: "session_starts_at", header: "session_starts_at" },
    { key: "status", header: "status" },
    { key: "source", header: "source" },
      ]}
    />
  );
}
