"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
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

export default function NotificationPreferencesPage() {
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const res = await api.get("/communications/preferences/");
        setPreferences(res.data);
      } catch (err) {
        toast.error("Failed to load preferences");
      } finally {
        setLoading(false);
      }
    };
    fetchPreferences();
  }, []);

  const handleToggle = (key: keyof Preferences) => {
    if (!preferences) return;
    setPreferences({ ...preferences, [key]: !preferences[key] });
  };

  const handleSave = async () => {
    if (!preferences) return;
    setSaving(true);
    try {
      const res = await api.patch("/communications/preferences/", preferences);
      setPreferences(res.data);
      toast.success("Preferences saved successfully!");
    } catch (err) {
      toast.error("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!preferences) return <div>Only guardians have notification preferences.</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Notification Preferences</h1>
        <p className="text-muted-foreground">Manage how you receive updates from PDN.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>WhatsApp Notifications</CardTitle>
            <CardDescription>Instant messages directly to your phone.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Transactional (Receipts, OTPs)</p>
                <p className="text-sm text-muted-foreground">Essential for account security and payments.</p>
              </div>
              <Switch checked={preferences.whatsapp_transactional} onCheckedChange={() => handleToggle('whatsapp_transactional')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Class Reminders</p>
                <p className="text-sm text-muted-foreground">Get notified before class starts with join links.</p>
              </div>
              <Switch checked={preferences.whatsapp_reminders} onCheckedChange={() => handleToggle('whatsapp_reminders')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Announcements</p>
                <p className="text-sm text-muted-foreground">Important updates and branch closures.</p>
              </div>
              <Switch checked={preferences.whatsapp_announcements} onCheckedChange={() => handleToggle('whatsapp_announcements')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Marketing</p>
                <p className="text-sm text-muted-foreground">Promotions for new courses or events.</p>
              </div>
              <Switch checked={preferences.whatsapp_marketing} onCheckedChange={() => handleToggle('whatsapp_marketing')} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Email Notifications</CardTitle>
            <CardDescription>Detailed updates sent to your inbox.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Transactional (Receipts, OTPs)</p>
                <p className="text-sm text-muted-foreground">Detailed PDF invoices and receipts.</p>
              </div>
              <Switch checked={preferences.email_transactional} onCheckedChange={() => handleToggle('email_transactional')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Class Reminders</p>
                <p className="text-sm text-muted-foreground">Calendar invites and links for classes.</p>
              </div>
              <Switch checked={preferences.email_reminders} onCheckedChange={() => handleToggle('email_reminders')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Announcements</p>
                <p className="text-sm text-muted-foreground">Newsletters and general updates.</p>
              </div>
              <Switch checked={preferences.email_announcements} onCheckedChange={() => handleToggle('email_announcements')} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Marketing</p>
                <p className="text-sm text-muted-foreground">Promotions for new courses or events.</p>
              </div>
              <Switch checked={preferences.email_marketing} onCheckedChange={() => handleToggle('email_marketing')} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save Preferences"}
        </Button>
      </div>
    </div>
  );
}
