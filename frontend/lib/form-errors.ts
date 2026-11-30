import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { isAxiosError } from "axios";

/** Map DRF validation payloads / 429 onto react-hook-form errors. */
export function applyApiFormErrors<T extends FieldValues>(
  err: unknown,
  setError: UseFormSetError<T>,
  fallback = "Something went wrong. Please try again.",
): void {
  if (!isAxiosError(err)) {
    setError("root", { type: "server", message: fallback });
    return;
  }

  if (err.response?.status === 429) {
    setError("root", {
      type: "server",
      message: "Too many submissions from this device. Please wait a few minutes and try again.",
    });
    return;
  }

  const data = err.response?.data;
  if (!data || typeof data !== "object") {
    setError("root", {
      type: "server",
      message: typeof data === "string" ? data : fallback,
    });
    return;
  }

  let mapped = false;
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    const message = Array.isArray(value)
      ? String(value[0])
      : typeof value === "string"
        ? value
        : null;
    if (!message) continue;

    if (key === "detail" || key === "non_field_errors") {
      setError("root", { type: "server", message });
      mapped = true;
      continue;
    }

    setError(key as Path<T>, { type: "server", message });
    mapped = true;
  }

  if (!mapped) {
    setError("root", { type: "server", message: fallback });
  }
}
