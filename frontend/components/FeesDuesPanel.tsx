"use client";

import Script from "next/script";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/AuthProvider";
import api from "@/lib/api";
import { isDemoMode } from "@/lib/demo";
import { useState } from "react";

interface Invoice {
  id: string;
  invoice_number: string;
  total_paise: number;
  balance_paise: number;
  due_date: string;
  status: string;
  student: string;
}

type RazorpayHandlerResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

export default function FeesDuesPanel({
  studentId,
  variant = "default",
}: {
  studentId?: string;
  variant?: "default" | "guardian" | "student";
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [paying, setPaying] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const isPortal = variant === "guardian" || variant === "student";
  const tone = variant === "student" ? "student" : "guardian";

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ["invoices", studentId || "all"],
    queryFn: async () => {
      const res = await api.get("/v1/payments/invoices/");
      const rows: Invoice[] = res.data.results || res.data;
      return studentId ? rows.filter((inv) => inv.student === studentId) : rows;
    },
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["invoices"] });

  const handlePayNow = async () => {
    const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!key) {
      toast.error("Payment is not configured (missing Razorpay key).");
      return;
    }
    if (!window.Razorpay) {
      toast.error("Razorpay checkout failed to load. Try again.");
      return;
    }

    setPaying(true);
    try {
      const unpaid = invoices.filter((inv) => inv.balance_paise > 0);
      if (unpaid.length === 0) return;

      const totalAmount = unpaid.reduce((sum, inv) => sum + inv.balance_paise, 0);
      const invoiceIds = unpaid.map((inv) => inv.id);
      const payStudentId = studentId || unpaid[0].student;

      const { data: order } = await api.post("/v1/payments/orders/", {
        amount_paise: totalAmount,
        invoice_ids: invoiceIds,
        student_id: payStudentId,
      });

      const options = {
        key,
        amount: order.amount_paise,
        currency: "INR",
        name: "Perin Devi Natyalayam",
        description: "Fee Payment",
        order_id: order.razorpay_order_id,
        handler: async (response: RazorpayHandlerResponse) => {
          try {
            await api.post("/v1/payments/orders/confirm/", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success("Payment received. Receipt will appear after confirmation.");
            refresh();
          } catch {
            toast.error(
              "Payment recorded by gateway; confirmation pending. Contact admin if needed."
            );
          }
        },
        prefill: {
          name: [user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username,
          email: user?.email || undefined,
          contact: user?.phone || undefined,
        },
        theme: { color: isPortal ? "#9c2a2a" : "#c9a227" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        toast.error(response.error?.description || "Payment failed");
      });
      rzp.open();
    } catch (err) {
      const detail =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Could not start payment";
      toast.error(detail);
    } finally {
      setPaying(false);
    }
  };

  const handleSimulatePayment = async () => {
    const unpaid = invoices.filter((inv) => inv.balance_paise > 0);
    if (unpaid.length === 0) return;

    setSimulating(true);
    try {
      const totalAmount = unpaid.reduce((sum, inv) => sum + inv.balance_paise, 0);
      const payStudentId = studentId || unpaid[0].student;
      await api.post("/v1/demo/simulate-payment/", {
        amount_paise: totalAmount,
        invoice_ids: unpaid.map((inv) => inv.id),
        student_id: payStudentId,
      });
      toast.success("Simulated payment captured. Receipt will appear shortly.");
      refresh();
    } catch (err) {
      const detail =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Simulate payment failed";
      toast.error(detail);
    } finally {
      setSimulating(false);
    }
  };

  const unpaidInvoices = invoices.filter((inv) => inv.balance_paise > 0);
  const totalDue = unpaidInvoices.reduce((sum, inv) => sum + inv.balance_paise, 0);
  const inr = (paise: number) =>
    `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  if (isLoading) {
    return (
      <div className={isPortal ? "text-sm text-[#5c534b]" : "text-muted-foreground"}>
        Loading dues…
      </div>
    );
  }

  if (isPortal) {
    const card = `${tone}-card`;
    const display = `${tone}-display`;
    const btnPrimary = `${tone}-btn-primary`;
    const btnSecondary = `${tone}-btn-secondary`;
    return (
      <div className="space-y-5">
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

        <div className={`${card} p-5`}>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5c534b]">
            Total outstanding
          </p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">{inr(totalDue)}</p>
          <p className="mt-1 text-xs text-[#5c534b]">
            Across {unpaidInvoices.length} active invoice{unpaidInvoices.length === 1 ? "" : "s"}
          </p>
        </div>

        {unpaidInvoices.length > 0 ? (
          <div className="space-y-3">
            <h2 className={`${display} text-xl font-semibold`}>Pending invoices</h2>
            {unpaidInvoices.map((inv) => (
              <div
                key={inv.id}
                className={`${card} flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between`}
              >
                <div>
                  <p className="font-semibold">{inv.invoice_number}</p>
                  <p className="text-xs text-[#5c534b]">Due: {inv.due_date}</p>
                </div>
                <div className="sm:text-right">
                  <p className="font-semibold text-[#9c2a2a]">{inr(inv.balance_paise)}</p>
                  <p className="text-xs text-[#5c534b]">Total: {inr(inv.total_paise)}</p>
                </div>
              </div>
            ))}
            <div className="flex flex-col justify-end gap-2 pt-2 sm:flex-row">
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  disabled={simulating || paying}
                  className={`${btnSecondary} h-11 px-4 text-sm`}
                >
                  {simulating ? "Simulating…" : "Simulate payment (demo)"}
                </button>
              ) : null}
              <button
                type="button"
                onClick={handlePayNow}
                disabled={paying || simulating}
                className={`${btnPrimary} h-11 px-4 text-sm`}
              >
                {paying ? "Processing…" : `Pay ${inr(totalDue)} now`}
              </button>
            </div>
          </div>
        ) : (
          <div className={`${card} p-8 text-center`}>
            <h3 className={`${display} text-xl font-semibold`}>All clear</h3>
            <p className="mt-1 text-sm text-[#5c534b]">No pending fee dues.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{inr(totalDue)}</div>
            <p className="text-xs text-muted-foreground">
              Across {unpaidInvoices.length} active invoice{unpaidInvoices.length === 1 ? "" : "s"}
            </p>
          </CardContent>
        </Card>
      </div>

      {unpaidInvoices.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Pending Invoices</CardTitle>
            <CardDescription>Pay all outstanding balances in one checkout.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {unpaidInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col gap-2 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-medium">{inv.invoice_number}</p>
                    <p className="text-sm text-muted-foreground">Due: {inv.due_date}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-medium text-red-600">{inr(inv.balance_paise)}</p>
                    <p className="text-sm text-muted-foreground">Total: {inr(inv.total_paise)}</p>
                  </div>
                </div>
              ))}

              <div className="flex flex-col justify-end gap-3 pt-4 sm:flex-row">
                {isDemoMode && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSimulatePayment}
                    disabled={simulating || paying}
                    size="lg"
                  >
                    {simulating ? "Simulating..." : "Simulate payment (demo)"}
                  </Button>
                )}
                <Button onClick={handlePayNow} disabled={paying || simulating} size="lg">
                  {paying ? "Processing..." : `Pay ${inr(totalDue)} Now`}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="rounded-md border bg-muted/20 p-8 text-center">
          <h3 className="text-lg font-medium">All clear!</h3>
          <p className="text-muted-foreground">No pending fee dues.</p>
        </div>
      )}
    </div>
  );
}
