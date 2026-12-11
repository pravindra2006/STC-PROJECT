import { API_URL } from "@/lib/env";

/**
 * URL for a dynamic entity's media file stored in R2 at `{entity}/{id}/{filename}`.
 * Returns "" when there is no filename — render a CSS placeholder, never guess a file.
 */
export function resolveMediaUrl(
  entity: string,
  id: string,
  filename: string | null | undefined,
) {
  const name = filename?.trim();
  if (!name) return "";
  return `${API_URL}/media/${encodeURIComponent(entity)}/${encodeURIComponent(id)}/${encodeURIComponent(name)}`;
}

/**
 * Display helper for admin & CMS fields that may hold:
 *  - empty/null -> "" (render CSS placeholder)
 *  - permanent storefront static path (`/assets/...`) -> returned as-is
 *  - full `/api/media/...` path or `https://` URL -> returned (with API_URL prefix if needed)
 *  - plain R2 filename -> strict `resolveMediaUrl(entity, id, value)`
 */
export function resolveDisplayMediaUrl(
  value: string | null | undefined,
  entity?: string,
  id?: string,
): string {
  const clean = value?.trim();
  if (!clean) return "";
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  if (clean.startsWith("/assets/")) return clean;
  if (clean.startsWith("/api/media/")) {
    return API_URL.startsWith("http")
      ? `${API_URL.replace(/\/api\/?$/, "")}${clean}`
      : clean;
  }
  if (entity && id) return resolveMediaUrl(entity, id, clean);
  return clean.startsWith("/") ? clean : "";
}
