"use client";

import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import api from "@/lib/api";

type Broadcast = {
  id: number;
  name: string;
  template_key: string;
  audience_filter: Record<string, unknown>;
  status: string;
  preview_count: number;
  preview_cost_paise: number;
  sent_count: number;
  failed_count: number;
  created_at: string;
};

async function loadBroadcasts(): Promise<Broadcast[]> {
  const res = await api.get("/v1/communications/broadcasts/");
  return res.data.results || res.data;
}

export default function BroadcastsPage() {
  const queryClient = useQueryClient();
  const {
    data: broadcasts = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["broadcasts"],
    queryFn: loadBroadcasts,
  });

  useEffect(() => {
    if (isError) toast.error("Failed to load broadcasts");
  }, [isError]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["broadcasts"] });

  const handlePreview = async (id: number) => {
    try {
      await api.post(`/v1/communications/broadcasts/${id}/preview/`);
      toast.success("Preview calculated");
      refresh();
    } catch {
      toast.error("Failed to preview broadcast");
    }
  };

  const handleConfirm = async (id: number) => {
    if (!confirm("Are you sure you want to send this broadcast?")) return;
    try {
      await api.post(`/v1/communications/broadcasts/${id}/confirm/`);
      toast.success("Broadcast queued for sending");
      refresh();
    } catch {
      toast.error("Failed to confirm broadcast");
    }
  };

  const handleCancel = async (id: number) => {
    if (!confirm("Are you sure you want to cancel this broadcast?")) return;
    try {
      await api.post(`/v1/communications/broadcasts/${id}/cancel/`);
      toast.success("Broadcast cancelled");
      refresh();
    } catch {
      toast.error("Failed to cancel broadcast");
    }
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Broadcasts</h1>
          <p className="text-muted-foreground">Manage bulk communications and announcements.</p>
        </div>
        <Button>Create Broadcast</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Broadcasts</CardTitle>
          <CardDescription>View and manage your recent broadcast campaigns.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Audience</TableHead>
                <TableHead>Preview</TableHead>
                <TableHead>Sent/Failed</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {broadcasts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No broadcasts found.
                  </TableCell>
                </TableRow>
              ) : (
                broadcasts.map((broadcast) => (
                  <TableRow key={broadcast.id}>
                    <TableCell className="font-medium">{broadcast.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          broadcast.status === "COMPLETED"
                            ? "default"
                            : broadcast.status === "CANCELLED"
                              ? "destructive"
                              : "secondary"
                        }
                      >
                        {broadcast.status}
                      </Badge>
                    </TableCell>
                    <TableCell>{(broadcast.audience_filter?.type as string) || "Custom"}</TableCell>
                    <TableCell>
                      {broadcast.preview_count} users
                      <br />
                      <span className="text-xs text-muted-foreground">
                        ₹{(broadcast.preview_cost_paise / 100).toFixed(2)} est.
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-green-600">{broadcast.sent_count}</span> /{" "}
                      <span className="text-red-600">{broadcast.failed_count}</span>
                    </TableCell>
                    <TableCell>{new Date(broadcast.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right space-x-2">
                      {broadcast.status === "DRAFT" && (
                        <Button size="sm" onClick={() => handlePreview(broadcast.id)}>
                          Preview
                        </Button>
                      )}
                      {broadcast.status === "PREVIEWED" && (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleConfirm(broadcast.id)}
                          >
                            Send
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleCancel(broadcast.id)}
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                      {broadcast.status === "SENDING" && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleCancel(broadcast.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
