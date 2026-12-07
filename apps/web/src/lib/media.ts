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
