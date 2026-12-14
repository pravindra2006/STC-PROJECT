import { apiFailureSchema, ERROR_CODES, type ApiSuccess } from "@repo/shared";
import type { ZodType } from "zod";
import { API_URL } from "@/lib/env";
import { ApiError } from "./errors";

type RequestOptions<T> = Omit<RequestInit, "body"> & {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  /** Validate `data` at runtime. Recommended for anything rendered. */
  schema?: ZodType<T>;
};

function buildUrl(path: string, query?: RequestOptions<unknown>["query"]): string {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query))
    if (v !== undefined) params.set(k, String(v));
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

/**
 * Single HTTP entry point for the app. Unwraps the `{ success, data | error }`
 * envelope and throws `ApiError` on failure. Request de-duplication and caching
 * are handled by TanStack Query — call this from query/mutation functions.
 */
export async function apiFetch<T>(
  path: string,
  options: RequestOptions<T> = {},
): Promise<T> {
  const { body, query, schema, headers, ...init } = options;
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(!isFormData && body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
        ...headers,
      },
      body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Network request failed", 0, "NETWORK");
  }

  const json: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const failure = apiFailureSchema.safeParse(json);
    if (failure.success) {
      const { code, message, details } = failure.data.error;
      throw new ApiError(message, res.status, code as ApiError["code"], details);
    }
    throw new ApiError(
      "Unable to reach our store right now. Please try again.",
      res.status,
      ERROR_CODES.INTERNAL,
    );
  }

  const data = (json as ApiSuccess<unknown>).data;
  return schema ? schema.parse(data) : (data as T);
}

export const api = {
  get: <T>(path: string, opts?: RequestOptions<T>) =>
    apiFetch<T>(path, { ...opts, method: "GET" }),
  post: <T>(path: string, body?: unknown, opts?: RequestOptions<T>) =>
    apiFetch<T>(path, { ...opts, method: "POST", body }),
  put: <T>(path: string, body?: unknown, opts?: RequestOptions<T>) =>
    apiFetch<T>(path, { ...opts, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, opts?: RequestOptions<T>) =>
    apiFetch<T>(path, { ...opts, method: "PATCH", body }),
  delete: <T>(path: string, opts?: RequestOptions<T>) =>
    apiFetch<T>(path, { ...opts, method: "DELETE" }),
};
