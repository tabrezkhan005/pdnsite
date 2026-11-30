import apiClient from "@/lib/api";

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1")}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

/** Ensure Django CSRF cookie exists before credentialed POSTs. */
export async function ensureCsrf(): Promise<void> {
  if (getCookie("csrftoken")) return;
  await apiClient.get("/v1/auth/csrf/");
}
