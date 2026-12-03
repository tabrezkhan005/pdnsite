"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Receipts"
      endpoint="/v1/ops/receipts/"
      columns={[
    { key: "receipt_number", header: "receipt_number" },
    { key: "student_name", header: "student_name" },
    { key: "amount_paise", header: "amount_paise" },
    { key: "pdf_url", header: "pdf_url" },
      ]}
    />
  );
}
