"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Enquiries"
      endpoint="/v1/ops/enquiries/"
      columns={[
    { key: "student_name", header: "student_name" },
    { key: "parent_name", header: "parent_name" },
    { key: "phone", header: "phone" },
    { key: "status", header: "status" },
    { key: "created_at", header: "created_at" },
      ]}
    />
  );
}
