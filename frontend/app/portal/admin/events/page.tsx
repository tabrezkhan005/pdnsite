"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Events"
      endpoint="/v1/ops/events/"
      columns={[
        { key: "title", header: "Title" },
        { key: "is_published", header: "Published" },
        { key: "start_date", header: "Start" },
      ]}
    />
  );
}
