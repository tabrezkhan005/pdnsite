"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Gallery"
      endpoint="/v1/ops/gallery/"
      columns={[
        { key: "title", header: "Title" },
        { key: "is_published", header: "Published" },
        { key: "consent_confirmed", header: "Consent" },
        { key: "display_order", header: "Order" },
      ]}
    />
  );
}
