"use client";

import ChildSwitcher from "@/components/ChildSwitcher";
import FeesDuesPanel from "@/components/FeesDuesPanel";
import { useSelectedChild } from "@/hooks/useSelectedChild";

export default function GuardianDuesPage() {
  const { childrenList, selectedId, setSelectedId } = useSelectedChild();

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h1 className="guardian-display text-3xl font-semibold md:text-4xl">Fee dues</h1>
        <p className="mt-1 text-sm text-[#5c534b]">
          Pay outstanding invoices for the selected child.
        </p>
      </div>
      <ChildSwitcher
        childrenList={childrenList}
        selectedId={selectedId}
        onChange={setSelectedId}
        tone="guardian"
      />
      {selectedId ? (
        <FeesDuesPanel studentId={selectedId} variant="guardian" />
      ) : (
        <p className="text-sm text-[#5c534b]">Select a child to view dues.</p>
      )}
    </div>
  );
}
