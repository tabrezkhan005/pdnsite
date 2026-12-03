"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";

export default function CreateStaffPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [branch, setBranch] = useState("");
  const [isTeacher, setIsTeacher] = useState(true);
  const [canPay, setCanPay] = useState(false);
  const [bio, setBio] = useState("");

  const { data: branches } = useQuery({
    queryKey: ["ops-branches-select"],
    queryFn: async () => {
      const res = await api.get("/v1/ops/branches/", { params: { page_size: 100 } });
      return res.data.results || res.data;
    },
  });

  const branchOpts = useMemo(() => {
    const list = (branches || []) as { id: string; name: string }[];
    return list.map((b) => ({ id: b.id, label: b.name }));
  }, [branches]);

  const field =
    "mt-1 w-full rounded-xl border border-[#d9cdba] bg-[#fffbf5] px-3 py-2 text-sm outline-none focus:border-[#9c2a2a]";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/v1/ops/staff/", {
        create_username: username,
        password,
        create_email: email || undefined,
        create_phone: phone || undefined,
        first_name: firstName,
        last_name: lastName,
        branch: branch || null,
        is_teacher: isTeacher,
        can_record_payments: canPay,
        bio,
      });
      toast.success(`Added ${isTeacher ? "teacher" : "staff"} @${username}`);
      router.push("/portal/admin/staff");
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
            Add teacher / staff
          </h1>
          <p className="mt-1 text-sm text-[#5a5048]">Creates a portal login they can use immediately.</p>
        </div>
        <Link href="/portal/admin/staff" className="text-sm font-medium text-[#9c2a2a] underline">
          Back
        </Link>
      </div>
      <form onSubmit={submit} className="space-y-3 rounded-2xl border border-[#d9cdba] bg-[#fffbf5] p-5">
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
          Branch
          <select className={field} value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option value="">Unassigned</option>
            {branchOpts.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Bio
          <textarea className={field} rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={isTeacher} onChange={(e) => setIsTeacher(e.target.checked)} />
            Teacher
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={canPay} onChange={(e) => setCanPay(e.target.checked)} />
            Can record offline payments
          </label>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#9c2a2a] py-2.5 text-sm font-semibold text-[#f7f1e8] disabled:opacity-60"
        >
          {loading ? "Saving…" : "Create staff account"}
        </button>
      </form>
    </div>
  );
}
