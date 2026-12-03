"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/lib/api";

type Opt = { id: string; label: string };

export default function CreateStudentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [branch, setBranch] = useState("");
  const [batch, setBatch] = useState("");
  const [guardianMode, setGuardianMode] = useState<"existing" | "new">("existing");
  const [guardian, setGuardian] = useState("");
  const [gUsername, setGUsername] = useState("");
  const [gPassword, setGPassword] = useState("");
  const [gFirst, setGFirst] = useState("");
  const [gLast, setGLast] = useState("");
  const [gEmail, setGEmail] = useState("");
  const [gPhone, setGPhone] = useState("");
  const [gRelation, setGRelation] = useState("Parent");

  const { data: guardians } = useQuery({
    queryKey: ["ops-guardians-select"],
    queryFn: async () => {
      const res = await api.get("/v1/ops/guardians/", { params: { page_size: 200 } });
      return res.data.results || res.data;
    },
  });
  const { data: branches } = useQuery({
    queryKey: ["ops-branches-select"],
    queryFn: async () => {
      const res = await api.get("/v1/ops/branches/", { params: { page_size: 100 } });
      return res.data.results || res.data;
    },
  });
  const { data: batches } = useQuery({
    queryKey: ["ops-batches-select", branch],
    queryFn: async () => {
      const res = await api.get("/v1/ops/batches/", { params: { page_size: 200 } });
      return res.data.results || res.data;
    },
  });

  const guardianOpts: Opt[] = useMemo(
    () =>
      (guardians || []).map((g: { id: string; full_name: string; username?: string }) => ({
        id: g.id,
        label: `${g.full_name}${g.username ? ` (@${g.username})` : ""}`,
      })),
    [guardians],
  );

  const branchOpts: Opt[] = useMemo(
    () => (branches || []).map((b: { id: string; name: string }) => ({ id: b.id, label: b.name })),
    [branches],
  );

  const batchOpts: Opt[] = useMemo(
    () =>
      (batches || [])
        .filter((b: { branch?: string }) => !branch || b.branch === branch)
        .map((b: { id: string; name: string; course_title?: string }) => ({
          id: b.id,
          label: b.course_title ? `${b.name} · ${b.course_title}` : b.name,
        })),
    [batches, branch],
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Student password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      let guardianId = guardian;
      if (guardianMode === "new") {
        if (!gUsername || !gPassword) {
          toast.error("Guardian username and password are required");
          setLoading(false);
          return;
        }
        const gRes = await api.post("/v1/ops/guardians/", {
          create_username: gUsername,
          password: gPassword,
          create_email: gEmail || undefined,
          create_phone: gPhone || undefined,
          first_name: gFirst,
          last_name: gLast,
          relationship_note: gRelation,
        });
        guardianId = gRes.data.id;
      }
      if (!guardianId) {
        toast.error("Select or create a guardian");
        setLoading(false);
        return;
      }
      const res = await api.post("/v1/ops/students/", {
        full_name: fullName,
        guardian: guardianId,
        branch,
        status: "ACTIVE",
        create_username: username,
        password,
        create_email: email || undefined,
        create_phone: phone || undefined,
        batch: batch || undefined,
      });
      toast.success(`Enrolled ${fullName} · login ${username}`);
      router.push(`/portal/admin/students/${res.data.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: unknown } };
      toast.error(
        typeof error.response?.data === "string"
          ? error.response.data
          : JSON.stringify(error.response?.data || "Failed"),
      );
    } finally {
      setLoading(false);
    }
  };

  const field =
    "mt-1 w-full rounded-xl border border-[#d9cdba] bg-[#fffbf5] px-3 py-2 text-sm text-[#1c1410] outline-none focus:border-[#9c2a2a]";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1
            className="text-3xl font-bold tracking-tight text-[#1c1410]"
            style={{ fontFamily: "var(--font-admin-display), 'Cormorant Garamond', Georgia, serif" }}
          >
            Enroll student
          </h1>
          <p className="mt-1 text-sm text-[#5a5048]">
            Create the profile, portal login, guardian link, and optional batch.
          </p>
        </div>
        <Link href="/portal/admin/students" className="text-sm font-medium text-[#9c2a2a] underline">
          Back
        </Link>
      </div>

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-[#d9cdba] bg-[#fffbf5] p-5 shadow-[0_18px_40px_-28px_rgba(28,20,16,.35)]">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#7a6f64]">Student</h2>
          <label className="block text-sm">
            Full name
            <input className={field} value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Username
              <input
                className={field}
                value={username}
                onChange={(e) => setUsername(e.target.value.trim())}
                autoComplete="off"
                required
              />
            </label>
            <label className="block text-sm">
              Password
              <input
                className={field}
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
                minLength={6}
              />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Email <span className="text-[#7a6f64]">(optional)</span>
              <input className={field} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="block text-sm">
              Phone <span className="text-[#7a6f64]">(optional)</span>
              <input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Branch
              <select className={field} value={branch} onChange={(e) => { setBranch(e.target.value); setBatch(""); }} required>
                <option value="">Select…</option>
                {branchOpts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Batch <span className="text-[#7a6f64]">(optional)</span>
              <select className={field} value={batch} onChange={(e) => setBatch(e.target.value)}>
                <option value="">Assign later</option>
                {batchOpts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <section className="space-y-3 border-t border-[#e8dfd2] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-[#7a6f64]">Guardian</h2>
            <div className="flex gap-1 rounded-full bg-[#ede3d4] p-1 text-xs font-semibold">
              <button
                type="button"
                className={`rounded-full px-3 py-1 ${guardianMode === "existing" ? "bg-[#1c1410] text-[#f7f1e8]" : "text-[#5a5048]"}`}
                onClick={() => setGuardianMode("existing")}
              >
                Existing
              </button>
              <button
                type="button"
                className={`rounded-full px-3 py-1 ${guardianMode === "new" ? "bg-[#1c1410] text-[#f7f1e8]" : "text-[#5a5048]"}`}
                onClick={() => setGuardianMode("new")}
              >
                New guardian
              </button>
            </div>
          </div>

          {guardianMode === "existing" ? (
            <label className="block text-sm">
              Guardian
              <select className={field} value={guardian} onChange={(e) => setGuardian(e.target.value)} required={guardianMode === "existing"}>
                <option value="">Select…</option>
                {guardianOpts.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm sm:col-span-1">
                First name
                <input className={field} value={gFirst} onChange={(e) => setGFirst(e.target.value)} required />
              </label>
              <label className="block text-sm">
                Last name
                <input className={field} value={gLast} onChange={(e) => setGLast(e.target.value)} />
              </label>
              <label className="block text-sm">
                Username
                <input className={field} value={gUsername} onChange={(e) => setGUsername(e.target.value.trim())} required />
              </label>
              <label className="block text-sm">
                Password
                <input className={field} type="text" value={gPassword} onChange={(e) => setGPassword(e.target.value)} required minLength={6} />
              </label>
              <label className="block text-sm">
                Email
                <input className={field} type="email" value={gEmail} onChange={(e) => setGEmail(e.target.value)} />
              </label>
              <label className="block text-sm">
                Phone
                <input className={field} value={gPhone} onChange={(e) => setGPhone(e.target.value)} />
              </label>
              <label className="block text-sm sm:col-span-2">
                Relationship
                <input className={field} value={gRelation} onChange={(e) => setGRelation(e.target.value)} />
              </label>
            </div>
          )}
        </section>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#9c2a2a] py-2.5 text-sm font-semibold text-[#f7f1e8] hover:bg-[#7f2222] disabled:opacity-60"
        >
          {loading ? "Enrolling…" : "Enroll student"}
        </button>
      </form>
    </div>
  );
}
