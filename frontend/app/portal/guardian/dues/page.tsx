"use client";

import GuardianShell from "@/components/GuardianShell";
import ChildSwitcher from "@/components/ChildSwitcher";
import FeesDuesPanel from "@/components/FeesDuesPanel";
import { useSelectedChild } from "@/hooks/useSelectedChild";

export default function GuardianDuesPage() {
  const { childrenList, selectedId, setSelectedId } = useSelectedChild();

  return (
    <GuardianShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-heading font-semibold">Fee Dues</h2>
          <p className="text-sm text-muted-foreground">Pay outstanding invoices for your child.</p>
        </div>
        <ChildSwitcher
          childrenList={childrenList}
          selectedId={selectedId}
          onChange={setSelectedId}
        />
        {selectedId ? (
          <FeesDuesPanel studentId={selectedId} />
        ) : (
          <p className="text-muted-foreground">Select a child to view dues.</p>
        )}
      </div>
    </GuardianShell>
  );
}
