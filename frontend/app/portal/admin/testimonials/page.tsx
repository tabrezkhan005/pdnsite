"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Testimonials"
      endpoint="/v1/ops/testimonials/"
      columns={[
    { key: "display_name", header: "display_name" },
    { key: "rating", header: "rating" },
    { key: "is_published", header: "is_published" },
      ]}
    />
  );
}
