"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import { useAuth } from "@/components/AuthProvider";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { isDemoMode } from "@/lib/demo";

type OutboxRow = {
  id: string;
  kind: string;
  template_key: string;
  recipient_masked: string;
  status: string;
  body_preview: string;
  otp_code: string;
  created_at: string;
};

export default function DemoOutboxPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["demo-outbox"],
    queryFn: async () => {
      const res = await api.get("/v1/demo/outbox/");
      return res.data as { count: number; results: OutboxRow[] };
    },
    enabled: isDemoMode && user?.role === "ADMIN",
    refetchInterval: 5000,
  });

  if (!isDemoMode) {
    return (
      <div className="min-h-screen p-6">
        <p className="text-muted-foreground">Demo outbox is only available in demo mode.</p>
        <Link href="/portal/admin" className="text-primary underline text-sm">
          Back to admin
        </Link>
      </div>
    );
  }

  if (!user) return null;

  const clearOutbox = async () => {
    try {
      await api.delete("/v1/demo/outbox/");
      toast.success("Demo outbox cleared");
      queryClient.invalidateQueries({ queryKey: ["demo-outbox"] });
    } catch {
      toast.error("Could not clear outbox");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card p-4 flex flex-wrap justify-between items-center gap-3 shadow-sm">
        <div>
          <h1 className="text-2xl font-heading font-bold text-primary">Demo outbox</h1>
          <p className="text-sm text-muted-foreground">
            Staging only â€” fake messages and OTP codes. Nothing is sent for real.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={clearOutbox}>
            Clear outbox
          </Button>
          <Link href="/portal/admin" className="text-sm text-primary hover:underline">
            Back
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {isLoading && <p className="text-muted-foreground">Loadingâ€¦</p>}
        {error && (
          <p className="text-destructive text-sm">
            Could not load outbox. Confirm you are admin on a staging API with demo features.
          </p>
        )}
        {data && (
          <>
            <p className="text-sm text-muted-foreground mb-4">{data.count} entries</p>
            <div className="overflow-x-auto border border-border rounded-lg">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-left">
                  <tr>
                    <th className="p-3 font-medium">When</th>
                    <th className="p-3 font-medium">Kind</th>
                    <th className="p-3 font-medium">Template</th>
                    <th className="p-3 font-medium">Recipient</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium">OTP / preview</th>
                  </tr>
                </thead>
                <tbody>
                  {data.results.map((row) => (
                    <tr key={row.id} className="border-t border-border">
                      <td className="p-3 whitespace-nowrap text-muted-foreground">
                        {new Date(row.created_at).toLocaleString()}
                      </td>
                      <td className="p-3 font-medium">{row.kind}</td>
                      <td className="p-3">{row.template_key || "â€”"}</td>
                      <td className="p-3 font-mono text-xs">{row.recipient_masked}</td>
                      <td className="p-3">{row.status}</td>
                      <td className="p-3">
                        {row.kind === "OTP" && row.otp_code ? (
                          <span className="font-mono text-lg tracking-widest text-[#7a5c12]">
                            {row.otp_code}
                          </span>
                        ) : (
                          <span className="text-muted-foreground text-xs line-clamp-2">
                            {row.body_preview || "â€”"}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {data.results.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-muted-foreground">
                        Outbox is empty. Trigger a notification or request an OTP to see entries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
