"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Fee plans"
      endpoint="/v1/ops/fee-plans/"
      columns={[
    { key: "name", header: "name" },
    { key: "amount_paise", header: "amount_paise" },
    { key: "frequency", header: "frequency" },
    { key: "is_active", header: "is_active" },
      ]}
    />
  );
}
