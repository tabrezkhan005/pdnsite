"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type Column<T> = {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
};

function rowsFrom(data: unknown): Record<string, unknown>[] {
  if (!data) return [];
  if (Array.isArray(data)) return data as Record<string, unknown>[];
  const obj = data as { results?: unknown };
  if (Array.isArray(obj.results)) return obj.results as Record<string, unknown>[];
  return [];
}

export function AdminResourceList<T extends Record<string, unknown>>({
  title,
  description,
  endpoint,
  columns,
  searchPlaceholder,
  actions,
  rowHref,
}: {
  title: string;
  description?: string;
  endpoint: string;
  columns: Column<T>[];
  searchPlaceholder?: string;
  actions?: React.ReactNode;
  rowHref?: (row: T) => string | undefined;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["ops", endpoint, q],
    queryFn: async () => {
      const res = await api.get(endpoint, { params: q ? { search: q } : undefined });
      return res.data;
    },
  });

  const rows = rowsFrom(data) as T[];

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="admin-display text-3xl font-semibold tracking-[-0.02em] text-[#16120f] md:text-4xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 max-w-2xl text-sm text-[#5c534b]">{description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={searchPlaceholder || "Search…"}
            className="rounded-md border border-[#d0c4b0] bg-[#f7f3ec] px-3 py-2 text-sm text-[#16120f] outline-none focus:border-[#16120f]"
          />
          <button
            type="button"
            onClick={() => refetch()}
            className="admin-btn-secondary h-10 px-3 text-sm"
          >
            Refresh
          </button>
          {actions}
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[#5c534b]">Loading…</p>
      ) : error ? (
        <p className="text-sm text-[#9c2a2a]">Failed to load.</p>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#d0c4b0] bg-[#f7f3ec]">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-[#d0c4b0] bg-white text-left text-[#5c534b]">
                <tr>
                  {columns.map((c) => (
                    <th
                      key={c.key}
                      className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em]"
                    >
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-12 text-center text-[#5c534b]"
                    >
                      No rows yet.
                    </td>
                  </tr>
                ) : (
                  rows.map((row, i) => {
                    const href = rowHref?.(row);
                    return (
                      <tr
                        key={String(row.id ?? i)}
                        className={`border-t border-[#d0c4b0] hover:bg-white ${
                          href ? "cursor-pointer" : ""
                        }`}
                        onClick={() => {
                          if (href) router.push(href);
                        }}
                        onKeyDown={(e) => {
                          if (!href) return;
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push(href);
                          }
                        }}
                        tabIndex={href ? 0 : undefined}
                      >
                        {columns.map((c) => (
                          <td key={c.key} className="px-4 py-3 text-[#16120f]">
                            {c.render ? c.render(row) : String(row[c.key] ?? "—")}
                          </td>
                        ))}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminPrimaryLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className="admin-btn-primary h-10 px-3.5 text-sm">
      {children}
    </Link>
  );
}
