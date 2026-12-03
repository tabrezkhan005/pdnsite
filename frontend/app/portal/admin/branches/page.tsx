"use client";

import {
  AdminPrimaryLink,
  AdminResourceList,
} from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Branches"
      description="Studio locations and online branches."
      endpoint="/v1/ops/branches/"
      actions={<AdminPrimaryLink href="/portal/admin/branches/create">Add branch</AdminPrimaryLink>}
      columns={[
        { key: "name", header: "Name" },
        { key: "code", header: "Code" },
        { key: "phone", header: "Phone" },
        {
          key: "is_active",
          header: "Active",
          render: (row) => (row.is_active ? "Yes" : "No"),
        },
      ]}
    />
  );
}
