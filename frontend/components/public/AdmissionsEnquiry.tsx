"use client";

import { EnquiryForm } from "@/components/public/EnquiryForm";

export function AdmissionsEnquiry({
  courseOptions = [],
  defaultCourse = "",
}: {
  courseOptions?: { value: string; label: string }[];
  defaultCourse?: string;
}) {
  return <EnquiryForm courseOptions={courseOptions} defaultCourse={defaultCourse} />;
}
