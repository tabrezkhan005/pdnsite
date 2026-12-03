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

export default function CreateBranchPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [code, setCode] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [mapUrl, setMapUrl] = useState("");

  const field =
    "mt-1 w-full rounded-xl border border-[#d9cdba] bg-[#fffbf5] px-3 py-2 text-sm outline-none focus:border-[#9c2a2a]";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/v1/ops/branches/", {
        name,
        slug: slug || slugify(name),
        code: code.toUpperCase(),
        address,
        phone,
        email,
        map_url: mapUrl,
        is_active: true,
      });
      toast.success(`Branch “${name}” created`);
      router.push("/portal/admin/branches");
    } catch (err: unknown) {
      const error = err as { response?: { data?: unknown } };
      toast.error(JSON.stringify(error.response?.data || "Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-3xl font-bold text-[#1c1410]"
            style={{ fontFamily: "var(--font-admin-display), 'Cormorant Garamond', Georgia, serif" }}
          >
            Add branch
          </h1>
          <p className="mt-1 text-sm text-[#5a5048]">Studio locations used for students, batches and IDs.</p>
        </div>
        <Link href="/portal/admin/branches" className="text-sm font-medium text-[#9c2a2a] underline">
          Back
        </Link>
      </div>
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-[#d9cdba] bg-[#fffbf5] p-5">
        <label className="block text-sm">
          Name
          <input
            className={field}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!slug || slug === slugify(name)) setSlug(slugify(e.target.value));
            }}
            required
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Slug
            <input className={field} value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </label>
          <label className="block text-sm">
            Code <span className="text-[#7a6f64]">(for student IDs)</span>
            <input
              className={field}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={10}
              required
            />
          </label>
        </div>
        <label className="block text-sm">
          Address
          <textarea className={field} rows={3} value={address} onChange={(e) => setAddress(e.target.value)} required />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            Phone
            <input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </label>
          <label className="block text-sm">
            Email
            <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
        </div>
        <label className="block text-sm">
          Map URL <span className="text-[#7a6f64]">(optional)</span>
          <input className={field} value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#9c2a2a] py-2.5 text-sm font-semibold text-[#f7f1e8] disabled:opacity-60"
        >
          {loading ? "Saving…" : "Create branch"}
        </button>
      </form>
    </div>
  );
}
