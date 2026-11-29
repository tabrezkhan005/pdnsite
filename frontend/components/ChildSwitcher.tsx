"use client";

import type { ChildStudent } from "@/components/AuthProvider";

type Props = {
  childrenList: ChildStudent[];
  selectedId: string | null;
  onChange: (id: string) => void;
};

export default function ChildSwitcher({ childrenList, selectedId, onChange }: Props) {
  if (childrenList.length === 0) {
    return <p className="text-sm text-muted-foreground">No linked students.</p>;
  }

  if (childrenList.length === 1) {
    return (
      <p className="text-sm text-muted-foreground">
        Viewing <span className="font-medium text-foreground">{childrenList[0].full_name}</span>
        {childrenList[0].student_id ? ` (${childrenList[0].student_id})` : ""}
      </p>
    );
  }

  return (
    <label className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:gap-3">
      <span className="text-muted-foreground">Child</span>
      <select
        className="rounded-md border border-input bg-background px-3 py-2"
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
    </label>
  );
}
