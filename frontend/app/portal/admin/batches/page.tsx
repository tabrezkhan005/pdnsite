"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Batches"
      endpoint="/v1/ops/batches/"
      columns={[
    { key: "name", header: "name" },
    { key: "course_title", header: "course_title" },
    { key: "branch_name", header: "branch_name" },
    { key: "teacher_name", header: "teacher_name" },
    { key: "mode", header: "mode" },
    { key: "is_active", header: "is_active" },
      ]}
    />
  );
}
