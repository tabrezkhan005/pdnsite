"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Invoices"
      endpoint="/v1/ops/invoices/"
      columns={[
    { key: "invoice_number", header: "invoice_number" },
    { key: "student_name", header: "student_name" },
    { key: "status", header: "status" },
    { key: "total_paise", header: "total_paise" },
    { key: "due_date", header: "due_date" },
      ]}
    />
  );
}
