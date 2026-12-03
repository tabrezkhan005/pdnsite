"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

export default function EditPagePage() {
  const params = useParams();
  const id = String(params.id || "");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["ops-page", id],
    enabled: !!id,
    queryFn: async () => (await api.get(`/v1/ops/pages/${id}/`)).data,
  });

  useEffect(() => {
    if (!data) return;
    setTitle(data.title || "");
    setSlug(data.slug || "");
    setContent(data.content || "");
    setPublished(!!data.is_published);
  }, [data]);

  const field =
    "mt-1 w-full rounded-xl border border-[#d9cdba] bg-[#fffbf5] px-3 py-2 text-sm outline-none focus:border-[#9c2a2a]";

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/v1/ops/pages/${id}/`, {
        title,
        slug,
        content,
        is_published: published,
      });
      toast.success("Page updated");
    } catch (err: unknown) {
      const error = err as { response?: { data?: unknown } };
      toast.error(JSON.stringify(error.response?.data || "Failed"));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) return <p className="text-sm text-[#5a5048]">Loading…</p>;
  if (error) return <p className="text-sm text-[#9c2a2a]">Page not found.</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-3xl font-bold text-[#1c1410]"
            style={{ fontFamily: "var(--font-admin-display), 'Cormorant Garamond', Georgia, serif" }}
          >
            Edit page
          </h1>
          <p className="mt-1 text-sm text-[#5a5048]">Update public site content.</p>
        </div>
        <Link href="/portal/admin/pages" className="text-sm font-medium text-[#9c2a2a] underline">
          All pages
        </Link>
      </div>
      <form onSubmit={save} className="space-y-3 rounded-2xl border border-[#d9cdba] bg-[#fffbf5] p-5">
        <label className="block text-sm">
          Title
          <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label className="block text-sm">
          Slug
          <input className={field} value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </label>
        <label className="block text-sm">
          Content
          <textarea
            className={`${field} min-h-[320px] font-mono text-[13px] leading-relaxed`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Published
        </label>
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-[#9c2a2a] py-2.5 text-sm font-semibold text-[#f7f1e8] disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
