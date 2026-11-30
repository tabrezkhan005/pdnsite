/**
 * Fail the frontend build if the Django API is unreachable.
 * Set SKIP_API_BUILD_CHECK=1 to skip (CI frontend-only jobs).
 *
 * Prefer BACKEND_URL / API_ORIGIN (server). Falls back to NEXT_PUBLIC_API_URL
 * when it is an absolute URL (not /api).
 */

function skip() {
  const v = (process.env.SKIP_API_BUILD_CHECK || "").trim().toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

function apiRoot() {
  const backend = process.env.BACKEND_URL || process.env.API_ORIGIN;
  if (backend) {
    const base = backend.replace(/\/+$/, "").replace(/\/api$/, "");
    return `${base}/api`;
  }
  const pub = process.env.NEXT_PUBLIC_API_URL || "";
  if (pub && pub !== "/api") {
    return pub.replace(/\/+$/, "");
  }
  return null;
}

async function main() {
  if (skip()) {
    console.log("check-api: SKIP_API_BUILD_CHECK set — skipping API reachability check.");
    return;
  }

  const root = apiRoot();
  if (!root) {
    console.error(
      "check-api: FAIL — set BACKEND_URL (or API_ORIGIN) to the Railway API origin " +
        "before building. Same-origin /api rewrites do not apply at build time.\n" +
        "Deploy the API first, then redeploy the frontend.\n" +
        "Local/CI without an API: SKIP_API_BUILD_CHECK=1",
    );
    process.exit(1);
  }

  const healthOrigin = root.replace(/\/api$/, "");
  const urls = [`${healthOrigin}/health/`, `${root}/v1/academics/branches/`];

  let lastErr = null;
  for (const url of urls) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (res.ok || res.status === 401 || res.status === 403) {
        console.log(`check-api: OK — ${url} → ${res.status}`);
        return;
      }
      lastErr = new Error(`${url} → HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
  }

  console.error(
    "check-api: FAIL — Django API unreachable at build time. " +
      "Never publishing an empty public site.\n" +
      `Tried: ${urls.join(", ")}\n` +
      `Error: ${lastErr}\n` +
      "Fix: ensure Railway web is healthy, set BACKEND_URL, then rebuild.",
  );
  process.exit(1);
}

main();
