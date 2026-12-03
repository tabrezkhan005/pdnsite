"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Payments"
      endpoint="/v1/ops/payments/"
      columns={[
    { key: "student_name", header: "student_name" },
    { key: "amount_paise", header: "amount_paise" },
    { key: "method", header: "method" },
    { key: "status", header: "status" },
    { key: "captured_at", header: "captured_at" },
      ]}
    />
  );
}
