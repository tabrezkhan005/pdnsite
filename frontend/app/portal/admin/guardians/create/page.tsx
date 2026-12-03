"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import api from "@/lib/api";

export default function CreateGuardianPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [relation, setRelation] = useState("Parent");

  const field =
    "mt-1 w-full rounded-md border border-[var(--admin-line)] bg-[var(--admin-panel)] px-3 py-2 text-sm outline-none focus:border-[var(--admin-ink)]";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/v1/ops/guardians/", {
        create_username: username,
        password,
        create_email: email || undefined,
        create_phone: phone || undefined,
        first_name: firstName,
        last_name: lastName,
        relationship_note: relation,
      });
      toast.success(`Guardian @${username} created`);
      router.push("/portal/admin/guardians");
    } catch (err: unknown) {
      const error = err as { response?: { data?: unknown } };
      toast.error(JSON.stringify(error.response?.data || "Failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="admin-display text-3xl font-semibold tracking-[-0.02em]">Add guardian</h1>
          <p className="mt-1 text-sm text-[var(--admin-muted)]">Creates a portal login for the parent/guardian.</p>
        </div>
        <Link href="/portal/admin/guardians" className="text-sm font-semibold text-[var(--admin-accent)] underline">
          Back
        </Link>
      </div>
      <form onSubmit={submit} className="space-y-3 rounded-xl border border-[var(--admin-line)] bg-[var(--admin-panel)] p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            First name
            <input className={field} value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
          </label>
          <label className="block text-sm">
            Last name
            <input className={field} value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </label>
          <label className="block text-sm">
            Username
            <input className={field} value={username} onChange={(e) => setUsername(e.target.value.trim())} required />
          </label>
          <label className="block text-sm">
            Password
            <input className={field} type="text" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </label>
          <label className="block text-sm">
            Email
            <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block text-sm">
            Phone
            <input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
        </div>
        <label className="block text-sm">
          Relationship
          <input className={field} value={relation} onChange={(e) => setRelation(e.target.value)} />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-[var(--admin-accent)] py-2.5 text-sm font-semibold text-white hover:bg-[var(--admin-accent-deep)] disabled:opacity-60"
        >
          {loading ? "Saving…" : "Create guardian"}
        </button>
      </form>
    </div>
  );
}
