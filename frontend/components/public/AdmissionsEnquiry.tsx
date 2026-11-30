"use client";

import { useSyncExternalStore } from "react";
import { EnquiryForm } from "@/components/public/EnquiryForm";

type Props = {
  courseOptions: { value: string; label: string }[];
  defaultCourse?: string;
};

function subscribe(onStoreChange: () => void) {
  window.addEventListener("hashchange", onStoreChange);
  return () => window.removeEventListener("hashchange", onStoreChange);
}

function getIntentSnapshot(): "enquiry" | "demo" {
  return window.location.hash === "#demo" ? "demo" : "enquiry";
}

function getServerIntentSnapshot(): "enquiry" | "demo" {
  return "enquiry";
}

/** Picks enquiry vs demo intent from the URL hash (#enquiry / #demo). */
export function AdmissionsEnquiry({ courseOptions, defaultCourse = "" }: Props) {
  const intent = useSyncExternalStore(subscribe, getIntentSnapshot, getServerIntentSnapshot);

  return (
    <EnquiryForm
      key={intent}
      courseOptions={courseOptions}
      defaultIntent={intent}
      defaultCourse={defaultCourse}
    />
  );
}
