/**
 * Resolve the API base URL for browser vs server (SSR/ISR/build).
 *
 * Same-origin demo: browser uses `/api` (Next rewrite → Railway).
 * Server always needs an absolute BACKEND_URL / API_ORIGIN when set.
 */

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function ensureApiSuffix(originOrApi: string): string {
  const base = stripTrailingSlash(originOrApi);
  return base.endsWith("/api") ? base : `${base}/api`;
}

export function isSameOriginApiMode(): boolean {
  if (process.env.NEXT_PUBLIC_API_SAME_ORIGIN === "true") return true;
  const pub = process.env.NEXT_PUBLIC_API_URL;
  return pub === "/api" || pub === "";
}

/** Absolute backend API root for Node (build / SSR / ISR). */
export function serverApiBaseUrl(): string | null {
  const backend = process.env.BACKEND_URL || process.env.API_ORIGIN;
  if (backend) return ensureApiSuffix(backend);
  const pub = process.env.NEXT_PUBLIC_API_URL;
  if (pub && pub !== "/api") return ensureApiSuffix(pub);
  return null;
}

export function resolveApiBaseUrl(): string {
  const onServer = typeof window === "undefined";
  if (onServer) {
    const server = serverApiBaseUrl();
    if (server) return server;
    if (isSameOriginApiMode()) {
      // Last resort during local `next dev` without BACKEND_URL
      return "http://127.0.0.1:8000/api";
    }
  } else if (isSameOriginApiMode()) {
    return "/api";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
}
