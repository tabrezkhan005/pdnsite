"use client";

import { useQuery } from "@tanstack/react-query";
import ChildSwitcher from "@/components/ChildSwitcher";
import { useSelectedChild } from "@/hooks/useSelectedChild";
import api from "@/lib/api";

type Invoice = {
  id: string;
  invoice_number: string;
  total_paise: number;
  balance_paise: number;
  due_date: string;
  status: string;
  student: string;
};

const inr = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

export default function GuardianReceiptsPage() {
  const { childrenList, selectedId, setSelectedId } = useSelectedChild();

  const { data: invoices = [], isLoading, error, refetch } = useQuery({
    queryKey: ["guardian-receipts", selectedId],
    queryFn: async () => {
      const res = await api.get("/v1/payments/invoices/");
      const rows: Invoice[] = res.data.results || res.data;
      return rows.filter((inv) => inv.student === selectedId && inv.balance_paise === 0);
    },
    enabled: !!selectedId,
  });

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="guardian-display text-3xl font-semibold md:text-4xl">Receipts</h1>
          <p className="mt-1 text-sm text-[#5c534b]">
            Paid invoices for the selected child. PDF receipts appear after payment capture.
          </p>
        </div>
        <button type="button" onClick={() => refetch()} className="guardian-btn-secondary h-10 px-3 text-sm">
          Refresh
        </button>
      </div>

      <ChildSwitcher
        childrenList={childrenList}
        selectedId={selectedId}
        onChange={setSelectedId}
        tone="guardian"
      />

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load receipts.</p>
      ) : invoices.length === 0 ? (
        <div className="guardian-card p-8 text-center text-sm text-[#5c534b]">
          No paid invoices yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
              <tr>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Invoice
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Due date
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Amount
                </th>
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-t border-[#d0c4b0]">
                  <td className="px-4 py-3 font-medium">{inv.invoice_number}</td>
                  <td className="px-4 py-3 text-[#5c534b]">{inv.due_date}</td>
                  <td className="px-4 py-3">{inr(inv.total_paise)}</td>
                  <td className="px-4 py-3">{inv.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
