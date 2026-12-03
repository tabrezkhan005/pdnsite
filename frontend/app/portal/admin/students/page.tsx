"use client";

import {
  AdminPrimaryLink,
  AdminResourceList,
} from "@/components/admin/AdminResourceList";

export default function Page() {
  return (
    <AdminResourceList
      title="Students"
      description="Open a student for attendance, fees, quizzes, and lesson progress."
      endpoint="/v1/ops/students/"
      actions={<AdminPrimaryLink href="/portal/admin/students/create">Enroll student</AdminPrimaryLink>}
      rowHref={(row) => `/portal/admin/students/${String(row.id)}`}
      columns={[
        { key: "full_name", header: "Name" },
        { key: "student_id", header: "ID" },
        { key: "username", header: "Login" },
        { key: "branch_name", header: "Branch" },
        { key: "status", header: "Status" },
        { key: "guardian_name", header: "Guardian" },
      ]}
    />
  );
}
