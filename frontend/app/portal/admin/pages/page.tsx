"use client";

import {
  AdminPrimaryLink,
  AdminResourceList,
} from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Site pages"
      description="CMS pages for the public website."
      endpoint="/v1/ops/pages/"
      actions={<AdminPrimaryLink href="/portal/admin/pages/create">New page</AdminPrimaryLink>}
      rowHref={(row) => `/portal/admin/pages/${String(row.id)}`}
      columns={[
        { key: "title", header: "Title" },
        { key: "slug", header: "Slug" },
        {
          key: "is_published",
          header: "Published",
          render: (row) => (row.is_published ? "Yes" : "Draft"),
        },
      ]}
    />
  );
}
