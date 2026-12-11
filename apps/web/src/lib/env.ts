import { z } from "zod";

const schema = z.object({
  VITE_API_URL: z.string().default("/api"),
  VITE_SITE_URL: z.string().default("http://localhost:3000"),
  VITE_SENTRY_DSN: z.string().optional(),
  MODE: z.string(),
  PROD: z.boolean(),
});

/** Validated public env. Import `env` — never read `import.meta.env` directly elsewhere. */
export const env = schema.parse(import.meta.env);

export const API_URL = env.VITE_API_URL.replace(/\/+$/, "");
export const SITE_URL = env.VITE_SITE_URL.replace(/\/+$/, "");

/** Resolve a path or asset URL to an absolute canonical URL for OpenGraph/Twitter tags. */
export function resolveSiteUrl(pathOrUrl: string): string {
  const trimmed = pathOrUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${SITE_URL}${normalizedPath}`;
}
