"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Courses"
      endpoint="/v1/ops/courses/"
      columns={[
        { key: "title", header: "Title" },
        { key: "slug", header: "Slug" },
        { key: "is_active", header: "Active" },
      ]}
    />
  );
}
