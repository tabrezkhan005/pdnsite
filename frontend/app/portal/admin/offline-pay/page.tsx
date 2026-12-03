"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

type Student = { id: string; full_name: string; student_id: string };

export default function OfflinePayPage() {
  const [studentId, setStudentId] = useState("");
  const [amountRupees, setAmountRupees] = useState("");
  const [method, setMethod] = useState("CASH");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const { data: students } = useQuery({
    queryKey: ["ops-students-select"],
    queryFn: async () => {
      const res = await api.get("/v1/ops/students/", { params: { page_size: 100 } });
      return (res.data.results || res.data) as Student[];
    },
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rupees = Number(amountRupees);
    if (!studentId || !rupees || rupees <= 0) {
      toast.error("Student and amount required");
      return;
    }
    setLoading(true);
    try {
      await api.post("/v1/ops/offline-payments/", {
        student_id: studentId,
        amount_paise: Math.round(rupees * 100),
        method,
        reference_note: note,
      });
      toast.success("Offline payment recorded");
      setAmountRupees("");
      setNote("");
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      toast.error(error.response?.data?.detail || "Failed to record payment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg space-y-4">
      <div>
        <h1 className="text-2xl font-heading font-bold">Offline payment</h1>
        <p className="text-sm text-muted-foreground">
          Record cash / UPI / bank transfer. Allocates to oldest open invoices and queues a receipt.
        </p>
      </div>
      <form onSubmit={submit} className="space-y-3 rounded-xl border border-border bg-card p-4">
        <label className="block text-sm">
          Student
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
          >
            <option value="">Selectâ€¦</option>
            {(students || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.full_name} ({s.student_id})
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Amount (â‚¹)
          <input
            type="number"
            min="1"
            step="0.01"
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            value={amountRupees}
            onChange={(e) => setAmountRupees(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          Method
          <select
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            value={method}
            onChange={(e) => setMethod(e.target.value)}
          >
            <option value="CASH">Cash</option>
            <option value="UPI_MANUAL">UPI manual</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
            <option value="CHEQUE">Cheque</option>
          </select>
        </label>
        <label className="block text-sm">
          Note
          <textarea
            className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary py-2 text-primary-foreground disabled:opacity-50"
        >
          {loading ? "Savingâ€¦" : "Record payment"}
        </button>
      </form>
    </div>
  );
}
