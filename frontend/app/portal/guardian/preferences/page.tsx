"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import GuardianShell from "@/components/GuardianShell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import api from "@/lib/api";

type Preferences = {
  whatsapp_transactional: boolean;
  whatsapp_reminders: boolean;
  whatsapp_announcements: boolean;
  whatsapp_marketing: boolean;
  email_transactional: boolean;
  email_reminders: boolean;
  email_announcements: boolean;
  email_marketing: boolean;
};

const LABELS: { key: keyof Preferences; title: string; hint: string; group: "wa" | "email" }[] = [
  { key: "whatsapp_transactional", title: "Transactional", hint: "Receipts and OTPs", group: "wa" },
  { key: "whatsapp_reminders", title: "Reminders", hint: "Class and fee reminders", group: "wa" },
  { key: "whatsapp_announcements", title: "Announcements", hint: "School updates", group: "wa" },
  { key: "whatsapp_marketing", title: "Marketing", hint: "Optional promotions", group: "wa" },
  { key: "email_transactional", title: "Transactional", hint: "Receipts and OTPs", group: "email" },
  { key: "email_reminders", title: "Reminders", hint: "Class and fee reminders", group: "email" },
  { key: "email_announcements", title: "Announcements", hint: "School updates", group: "email" },
  { key: "email_marketing", title: "Marketing", hint: "Optional promotions", group: "email" },
];

export default function GuardianPreferencesPage() {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/v1/communications/preferences/");
        setPreferences(res.data);
      } catch {
        toast.error("Failed to load preferences");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!preferences) return;
    setSaving(true);
    try {
      const res = await api.patch("/v1/communications/preferences/", preferences);
      setPreferences(res.data);
      toast.success("Preferences saved");
    } catch {
      toast.error("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  return (
    <GuardianShell>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-heading font-semibold">Notification Preferences</h2>
          <p className="text-sm text-muted-foreground">Choose how PDN contacts you.</p>
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : !preferences ? (
          <p className="text-muted-foreground">Preferences are only available for guardian accounts.</p>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2">
              {(["wa", "email"] as const).map((group) => (
                <Card key={group}>
                  <CardHeader>
                    <CardTitle>{group === "wa" ? "WhatsApp" : "Email"}</CardTitle>
                    <CardDescription>
                      {group === "wa" ? "Messages to your phone" : "Messages to your inbox"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {LABELS.filter((l) => l.group === group).map((item) => (
                      <div key={item.key} className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-muted-foreground">{item.hint}</p>
                        </div>
                        <Switch
                          checked={preferences[item.key]}
                          onCheckedChange={() =>
                            setPreferences({ ...preferences, [item.key]: !preferences[item.key] })
                          }
                          aria-label={item.title}
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save preferences"}
            </Button>
          </>
        )}
      </div>
    </GuardianShell>
  );
}
