"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Demo bookings"
      endpoint="/v1/ops/demo-bookings/"
      columns={[
    { key: "status", header: "status" },
    { key: "preferred_date", header: "preferred_date" },
    { key: "time_band", header: "time_band" },
    { key: "created_at", header: "created_at" },
      ]}
    />
  );
}
