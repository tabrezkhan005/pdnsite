"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Enrollments"
      endpoint="/v1/ops/enrollments/"
      columns={[
    { key: "student_name", header: "student_name" },
    { key: "batch_name", header: "batch_name" },
    { key: "status", header: "status" },
    { key: "enrolled_on", header: "enrolled_on" },
      ]}
    />
  );
}
