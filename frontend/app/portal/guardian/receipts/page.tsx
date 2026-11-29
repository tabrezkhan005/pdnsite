"use client";

import { useQuery } from "@tanstack/react-query";
import GuardianShell from "@/components/GuardianShell";
import ChildSwitcher from "@/components/ChildSwitcher";
import { useSelectedChild } from "@/hooks/useSelectedChild";
import api from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Invoice = {
  id: string;
  invoice_number: string;
  total_paise: number;
  balance_paise: number;
  due_date: string;
  status: string;
  student: string;
};

export default function GuardianReceiptsPage() {
  const { childrenList, selectedId, setSelectedId } = useSelectedChild();

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ["guardian-receipts", selectedId],
    queryFn: async () => {
      const res = await api.get("/v1/payments/invoices/");
      const rows: Invoice[] = res.data.results || res.data;
      return rows.filter(
        (inv) => inv.student === selectedId && inv.balance_paise === 0
      );
    },
    enabled: !!selectedId,
  });

  return (
    <GuardianShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-heading font-semibold">Receipts</h2>
          <p className="text-sm text-muted-foreground">
            Paid invoices for the selected child. PDF receipts are issued after payment capture.
          </p>
        </div>

        <ChildSwitcher
          childrenList={childrenList}
          selectedId={selectedId}
          onChange={setSelectedId}
        />

        {isLoading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : invoices.length === 0 ? (
          <p className="text-muted-foreground">No paid invoices yet.</p>
        ) : (
          <div className="space-y-3">
            {invoices.map((inv) => (
              <Card key={inv.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{inv.invoice_number}</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:justify-between">
                  <span>Due date: {inv.due_date}</span>
                  <span className="font-medium text-foreground">
                    ₹{(inv.total_paise / 100).toFixed(2)} · {inv.status}
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </GuardianShell>
  );
}
