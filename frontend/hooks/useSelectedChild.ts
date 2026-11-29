"use client";

import { useMemo, useState } from "react";
import { useAuth, type ChildStudent } from "@/components/AuthProvider";

export function useSelectedChild() {
  const { user } = useAuth();
  const childrenList: ChildStudent[] = useMemo(
    () => user?.children || [],
    [user?.children]
  );
  const [overrideId, setOverrideId] = useState<string | null>(null);

  const selectedId =
    childrenList.length === 0
      ? null
      : overrideId && childrenList.some((c) => c.id === overrideId)
        ? overrideId
        : childrenList[0].id;

  const setSelectedId = (id: string) => setOverrideId(id);
  const selected = childrenList.find((c) => c.id === selectedId) || null;

  return { childrenList, selectedId, setSelectedId, selected };
}
