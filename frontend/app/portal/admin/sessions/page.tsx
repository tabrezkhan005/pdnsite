"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Sessions"
      endpoint="/v1/ops/sessions/"
      columns={[
    { key: "batch_name", header: "batch_name" },
    { key: "starts_at", header: "starts_at" },
    { key: "ends_at", header: "ends_at" },
    { key: "mode", header: "mode" },
    { key: "status", header: "status" },
      ]}
    />
  );
}
