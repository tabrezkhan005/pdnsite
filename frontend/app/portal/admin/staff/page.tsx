"use client";

import {
  AdminPrimaryLink,
  AdminResourceList,
} from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Staff & teachers"
      description="Portal accounts for teachers and front-desk staff."
      endpoint="/v1/ops/staff/"
      actions={<AdminPrimaryLink href="/portal/admin/staff/create">Add teacher / staff</AdminPrimaryLink>}
      columns={[
        { key: "full_name", header: "Name" },
        { key: "username", header: "Login" },
        {
          key: "is_teacher",
          header: "Teacher",
          render: (row) => (row.is_teacher ? "Yes" : "No"),
        },
        {
          key: "can_record_payments",
          header: "Can take fees",
          render: (row) => (row.can_record_payments ? "Yes" : "No"),
        },
      ]}
    />
  );
}
