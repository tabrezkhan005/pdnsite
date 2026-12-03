"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export default function CreatePagePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(false);

  const field =
    "mt-1 w-full rounded-xl border border-[#d9cdba] bg-[#fffbf5] px-3 py-2 text-sm outline-none focus:border-[#9c2a2a]";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/v1/ops/pages/", {
        title,
        slug: slug || slugify(title),
        content,
        is_published: published,
      });
      toast.success("Page saved");
      router.push(`/portal/admin/pages/${res.data.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: unknown } };
      toast.error(JSON.stringify(error.response?.data || "Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-3xl font-bold text-[#1c1410]"
            style={{ fontFamily: "var(--font-admin-display), 'Cormorant Garamond', Georgia, serif" }}
          >
            New site page
          </h1>
          <p className="mt-1 text-sm text-[#5a5048]">Add CMS content for the public website.</p>
        </div>
        <Link href="/portal/admin/pages" className="text-sm font-medium text-[#9c2a2a] underline">
          Back
        </Link>
      </div>
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-[#d9cdba] bg-[#fffbf5] p-5">
        <label className="block text-sm">
          Title
          <input
            className={field}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slug || slug === slugify(title)) setSlug(slugify(e.target.value));
            }}
            required
          />
        </label>
        <label className="block text-sm">
          Slug
          <input className={field} value={slug} onChange={(e) => setSlug(e.target.value)} required />
        </label>
        <label className="block text-sm">
          Content
          <textarea
            className={`${field} min-h-[280px] font-mono text-[13px] leading-relaxed`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </label>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Publish now
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#9c2a2a] py-2.5 text-sm font-semibold text-[#f7f1e8] disabled:opacity-60"
        >
          {loading ? "Saving…" : "Create page"}
        </button>
      </form>
    </div>
  );
}
