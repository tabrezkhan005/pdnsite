"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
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

export default function StudentPreferencesPage() {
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
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="student-display text-3xl font-semibold md:text-4xl">
            Notification preferences
          </h1>
          <p className="mt-1 text-sm text-[#5c534b]">
            Manage how you receive updates from PDN. Guardians usually control family messaging.
          </p>
        </div>
        {preferences ? (
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="student-btn-primary h-10 px-4 text-sm"
          >
            {saving ? "Saving…" : "Save preferences"}
          </button>
        ) : null}
      </div>

      {loading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : !preferences ? (
        <div className="student-card p-8 text-center text-sm text-[#5c534b]">
          Preferences are managed on the guardian account for this enrollment.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(["wa", "email"] as const).map((group) => (
            <section key={group} className="student-card p-5">
              <h2 className="student-display text-xl font-semibold">
                {group === "wa" ? "WhatsApp" : "Email"}
              </h2>
              <p className="mt-1 text-xs text-[#5c534b]">
                {group === "wa" ? "Messages to your phone" : "Messages to your inbox"}
              </p>
              <div className="mt-4 space-y-4">
                {LABELS.filter((l) => l.group === group).map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-xs text-[#5c534b]">{item.hint}</p>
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
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
