"use client";

import type { ChildStudent } from "@/components/AuthProvider";

type Props = {
  childrenList: ChildStudent[];
  selectedId: string | null;
  onChange: (id: string) => void;
  /** Visual tone for portal shells that use custom CSS tokens. */
  tone?: "default" | "guardian";
};

export default function ChildSwitcher({
  childrenList,
  selectedId,
  onChange,
  tone = "default",
}: Props) {
  const isGuardian = tone === "guardian";

  if (childrenList.length === 0) {
    return (
      <p className={`text-sm ${isGuardian ? "guardian-muted" : "text-muted-foreground"}`}>
        No linked students.
      </p>
    );
  }

  if (childrenList.length === 1) {
    return (
      <div
        className={
          isGuardian
            ? "guardian-card inline-flex items-center gap-2 px-3 py-2 text-sm"
            : "text-sm text-muted-foreground"
        }
      >
        <span className={isGuardian ? "guardian-muted" : ""}>Viewing</span>
        <span className="font-semibold">
          {childrenList[0].full_name}
          {childrenList[0].student_id ? ` · ${childrenList[0].student_id}` : ""}
        </span>
      </div>
    );
  }

  return (
    <div
      className={
        isGuardian
          ? "guardian-card flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between"
          : "flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-3"
      }
    >
      <div>
        <p
          className={
            isGuardian
              ? "text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5c534b]"
              : "text-muted-foreground"
          }
        >
          Child
        </p>
        {isGuardian ? (
          <p className="text-xs guardian-muted">One login covers siblings — switch anytime.</p>
        ) : null}
      </div>
      <label className="sr-only" htmlFor="child-switcher">
        Select child
      </label>
      <select
        id="child-switcher"
        className={
          isGuardian
            ? "guardian-select min-w-56 px-3 py-2 text-sm font-medium"
            : "rounded-md border border-input bg-background px-3 py-2"
        }
        value={selectedId || ""}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Select child"
      >
        {childrenList.map((child) => (
          <option key={child.id} value={child.id}>
            {child.full_name}
            {child.student_id ? ` (${child.student_id})` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
