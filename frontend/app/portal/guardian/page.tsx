"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Bell, ClipboardCheck, Receipt, Wallet } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import ChildSwitcher from "@/components/ChildSwitcher";
import { useSelectedChild } from "@/hooks/useSelectedChild";
import api from "@/lib/api";

type AttendanceSummary = {
  percentage?: number;
  present?: number;
  late?: number;
  absent?: number;
  excused?: number;
};

type Invoice = {
  id: string;
  student: string;
  balance_paise: number;
  status: string;
};

export default function GuardianOverviewPage() {
  const { user } = useAuth();
  const { childrenList, selectedId, setSelectedId, selected } = useSelectedChild();
  const name =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
    user?.username ||
    "Guardian";

  const { data: summary } = useQuery<AttendanceSummary>({
    queryKey: ["guardian-attendance", selectedId],
    queryFn: async () =>
      (await api.get("/v1/attendance/summary/", { params: { student_id: selectedId } })).data,
    enabled: !!selectedId,
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["guardian-overview-invoices", selectedId],
    queryFn: async () => {
      const res = await api.get("/v1/payments/invoices/");
      const rows: Invoice[] = res.data.results || res.data;
      return rows.filter((inv) => inv.student === selectedId && inv.balance_paise > 0);
    },
    enabled: !!selectedId,
  });

  const duePaise = invoices.reduce((sum, inv) => sum + inv.balance_paise, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <section className="relative overflow-hidden rounded-2xl border border-[#d0c4b0] bg-[#f7f3ec] px-6 py-7 md:px-8">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(800px 260px at 0% 0%, rgba(28,40,52,.12), transparent 55%), radial-gradient(700px 240px at 100% 0%, rgba(156,42,42,.12), transparent 50%)",
          }}
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5c534b]">
              Family desk
            </p>
            <h1 className="guardian-display mt-2 text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
              Namaste, {name.split(" ")[0]}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[#5c534b]">
              Follow attendance, clear fees, and keep notification preferences up to date for your
              children.
            </p>
          </div>
          <Link href="/portal/guardian/dues" className="guardian-btn-primary h-10 px-3.5 text-sm">
            Pay dues <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <ChildSwitcher
        childrenList={childrenList}
        selectedId={selectedId}
        onChange={setSelectedId}
        tone="guardian"
      />

      {!selected ? (
        <div className="guardian-card p-8 text-center text-sm text-[#5c534b]">
          No students are linked to this guardian account.
        </div>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-3">
            <div className="guardian-card p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                Attendance
              </p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                {summary?.percentage == null ? "—" : `${summary.percentage}%`}
              </p>
              <p className="mt-1 text-xs text-[#5c534b]">
                {summary
                  ? `${summary.present ?? 0} present · ${summary.absent ?? 0} absent`
                  : "No records yet"}
              </p>
            </div>
            <div className="guardian-card p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                Outstanding
              </p>
              <p className="mt-2 text-3xl font-semibold tabular-nums">
                ₹{Math.round(duePaise / 100).toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-[#5c534b]">
                {invoices.length} open invoice{invoices.length === 1 ? "" : "s"}
              </p>
            </div>
            <div className="guardian-card p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
                Selected child
              </p>
              <p className="guardian-display mt-2 text-2xl font-semibold">{selected.full_name}</p>
              <p className="mt-1 text-xs text-[#5c534b]">{selected.student_id || "—"}</p>
            </div>
          </section>

          <section>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.1em] text-[#5c534b]">
              Quick actions
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  href: "/portal/guardian/attendance",
                  label: "Attendance",
                  hint: "Present, late, absent",
                  icon: ClipboardCheck,
                },
                {
                  href: "/portal/guardian/dues",
                  label: "Pay dues",
                  hint: "Outstanding invoices",
                  icon: Wallet,
                },
                {
                  href: "/portal/guardian/receipts",
                  label: "Receipts",
                  hint: "Paid invoices",
                  icon: Receipt,
                },
                {
                  href: "/portal/guardian/preferences",
                  label: "Preferences",
                  hint: "WhatsApp & email",
                  icon: Bell,
                },
              ].map((q) => (
                <Link key={q.href} href={q.href} className="guardian-card p-4 transition-colors">
                  <span className="grid h-8 w-8 place-items-center rounded-md bg-[#1c2834] text-white">
                    <q.icon size={15} />
                  </span>
                  <span className="mt-3 block text-sm font-semibold">{q.label}</span>
                  <span className="mt-0.5 block text-xs text-[#5c534b]">{q.hint}</span>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
