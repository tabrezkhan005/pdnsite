"use client";

import { AdminResourceList } from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Audit log"
      endpoint="/v1/ops/audit-logs/"
      columns={[
    { key: "created_at", header: "created_at" },
    { key: "actor_username", header: "actor_username" },
    { key: "action", header: "action" },
    { key: "target_object_id", header: "target_object_id" },
      ]}
    />
  );
}
