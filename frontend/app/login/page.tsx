"use client";

import React, { useState } from "react";
import { portalPathForRole, useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { isDemoMode } from "@/lib/demo";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const user = await login(username.trim(), password);
      router.push(portalPathForRole(user.role));
    } catch (err) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error = err as Error & { response?: any };
      const data = error.response?.data;
      const detail =
        data?.detail ||
        data?.non_field_errors?.[0] ||
        (typeof data === "object" && data !== null
          ? Object.values(data).flat?.()?.[0]
          : null) ||
        "Invalid username or password.";
      setError(String(detail));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-card p-8 shadow-2xl border border-border">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold font-heading text-primary">PDN Portal</h1>
          <p className="mt-2 text-muted-foreground">Sign in with your username and password</p>
          {isDemoMode && (
            <div className="mt-3 text-sm text-[#7a5c12] bg-[#fff8e7] border border-[#c9a227]/60 rounded-md px-3 py-2 text-left space-y-1">
              <p className="font-medium">Demo accounts</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>
                  Admin: <code>demo_admin</code> / <code>demo-admin</code>
                </li>
                <li>
                  Teacher: <code>demo_teacher</code> / <code>demo-teacher</code>
                </li>
                <li>
                  Guardian: <code>demo_guard0</code> / <code>demo-guardian</code>
                </li>
                <li>
                  Student: <code>demo_student</code> / <code>demo-student</code>
                </li>
              </ul>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive border border-destructive/20">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="username" className="mb-1 block text-sm font-medium">
              Username
            </label>
            <input
              id="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="demo_admin"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-md bg-primary py-2 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
