"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import api from "@/lib/api";

type Broadcast = {
  id: number;
  name: string;
  template: number;
  template_key?: string;
  audience_filter: Record<string, unknown>;
  status: string;
  preview_count: number;
  preview_cost_paise: number;
  sent_count: number;
  failed_count: number;
  created_at: string;
};

type Template = {
  id: number;
  key: string;
  channel: string;
  category: string;
  approval_status: string;
};

async function loadBroadcasts(): Promise<Broadcast[]> {
  const res = await api.get("/v1/communications/broadcasts/");
  return res.data.results || res.data;
}

async function loadTemplates(): Promise<Template[]> {
  const res = await api.get("/v1/communications/templates/");
  return res.data.results || res.data;
}

export default function BroadcastsPage() {
  const queryClient = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [templateIdOverride, setTemplateIdOverride] = useState<string | null>(null);
  const [audienceType, setAudienceType] = useState("all_active_students");
  const [creating, setCreating] = useState(false);

  const {
    data: broadcasts = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["broadcasts"],
    queryFn: loadBroadcasts,
  });

  const { data: templates = [] } = useQuery({
    queryKey: ["message-templates"],
    queryFn: loadTemplates,
    enabled: showCreate,
  });

  useEffect(() => {
    if (isError) toast.error("Failed to load broadcasts");
  }, [isError]);

  const templateId =
    templateIdOverride && templates.some((t) => String(t.id) === templateIdOverride)
      ? templateIdOverride
      : templates[0]
        ? String(templates[0].id)
        : "";

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["broadcasts"] });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !templateId) {
      toast.error("Name and template are required");
      return;
    }
    setCreating(true);
    try {
      await api.post("/v1/communications/broadcasts/", {
        name: name.trim(),
        template: Number(templateId),
        audience_filter: { type: audienceType },
      });
      toast.success("Draft broadcast created");
      setShowCreate(false);
      setName("");
      refresh();
    } catch {
      toast.error("Failed to create broadcast");
    } finally {
      setCreating(false);
    }
  };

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

  if (isLoading) return <div className="p-6">Loading...</div>;

  return (
    <div className="space-y-6 p-6 max-w-6xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/portal/admin" className="text-sm text-primary hover:underline">
            â† Admin
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Broadcasts</h1>
          <p className="text-muted-foreground">Manage bulk communications and announcements.</p>
        </div>
        <Button onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? "Close" : "Create Broadcast"}
        </Button>
      </div>

      {showCreate && (
        <Card>
          <CardHeader>
            <CardTitle>New draft broadcast</CardTitle>
            <CardDescription>Creates a DRAFT. Preview before sending.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4 max-w-lg">
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="bc-name">
                  Name
                </label>
                <Input
                  id="bc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="March fee reminder"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="bc-template">
                  Template
                </label>
                <select
                  id="bc-template"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={templateId}
                  onChange={(e) => setTemplateIdOverride(e.target.value)}
                  required
                >
                  {templates.length === 0 ? (
                    <option value="">No templates available</option>
                  ) : (
                    templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.key} Â· {t.channel} ({t.approval_status})
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" htmlFor="bc-audience">
                  Audience
                </label>
                <select
                  id="bc-audience"
                  className="w-full rounded-md border border-input bg-background px-3 py-2"
                  value={audienceType}
                  onChange={(e) => setAudienceType(e.target.value)}
                >
                  <option value="all_active_students">All active students</option>
                </select>
              </div>
              <Button type="submit" disabled={creating || templates.length === 0}>
                {creating ? "Creating..." : "Create draft"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Broadcasts</CardTitle>
          <CardDescription>View and manage your recent broadcast campaigns.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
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
                    <TableCell className="font-medium">
                      {broadcast.name}
                      {broadcast.template_key ? (
                        <span className="block text-xs text-muted-foreground">
                          {broadcast.template_key}
                        </span>
                      ) : null}
                    </TableCell>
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
                        â‚¹{(broadcast.preview_cost_paise / 100).toFixed(2)} est.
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
                          <Button size="sm" onClick={() => handleConfirm(broadcast.id)}>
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
