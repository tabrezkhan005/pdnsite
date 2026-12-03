"use client";

import {
  AdminPrimaryLink,
  AdminResourceList,
} from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Guardians"
      description="Parent and guardian portal accounts linked to students."
      endpoint="/v1/ops/guardians/"
      actions={<AdminPrimaryLink href="/portal/admin/guardians/create">Add guardian</AdminPrimaryLink>}
      columns={[
        { key: "full_name", header: "Name" },
        { key: "username", header: "Login" },
        { key: "phone", header: "Phone" },
        { key: "email", header: "Email" },
      ]}
    />
  );
}
