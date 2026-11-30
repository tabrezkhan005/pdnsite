import axios from "axios";
import { resolveApiBaseUrl } from "@/lib/api-base";

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1")}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]) : null;
}

const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  // Re-resolve in case env differs between edge/server contexts.
  config.baseURL = resolveApiBaseUrl();
  const method = (config.method || "get").toLowerCase();
  if (["post", "put", "patch", "delete"].includes(method)) {
    const csrf = getCookie("csrftoken");
    if (csrf) {
      config.headers.set("X-CSRFToken", csrf);
    }
  }
  return config;
});

export default apiClient;
