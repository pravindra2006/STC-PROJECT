import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../types.ts";

type CacheOptions = {
  /** Invalidation group, e.g. "products". Call `cache.invalidate("products")` after writes. */
  namespace: string;
  ttlSeconds?: number;
};

export function isCacheBypassRequest(headers: Headers): boolean {
  const flag = headers.get("x-no-cache")?.toLowerCase();
  if (flag === "1" || flag === "true") return true;
  const cc = headers.get("cache-control")?.toLowerCase() ?? "";
  return cc.includes("no-cache") || cc.includes("no-store");
}

/**
 * Response cache for PUBLIC, non-personalized GET endpoints only.
 * Protected by per-isolate single-flight + distributed Redis SET NX EX lock
 * and deterministic TTL jitter.
 * Admin panel requests send `X-No-Cache: 1` to always read fresh data.
 */
export const cacheResponse = ({ namespace, ttlSeconds = 300 }: CacheOptions) =>
  createMiddleware<AppEnv>(async (c, next) => {
    if (c.req.method !== "GET") return next();

    if (isCacheBypassRequest(c.req.raw.headers)) {
      await next();
      c.header("Cache-Control", "no-store");
      c.header("X-Cache", "BYPASS");
      return;
    }

    const { cache } = c.var.services;
    const url = new URL(c.req.url);
    const key = `${url.pathname}${url.search}`;

    let handlerRan = false;
    const { value, status } = await cache.getOrLoad<unknown>(
      namespace,
      key,
      ttlSeconds,
      async () => {
        handlerRan = true;
        await next();
        if (c.res.status >= 200 && c.res.status < 300) {
          const body: unknown = await c.res.clone().json();
          return { cacheable: true, value: body };
        }
        return { cacheable: false, value: null };
      },
    );

    if (handlerRan) {
      c.header("X-Cache", status);
      if (c.res.status >= 200 && c.res.status < 300) {
        c.header("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
      }
      return;
    }

    c.header("X-Cache", status);
    c.header("Cache-Control", "public, max-age=30, stale-while-revalidate=60");
    return c.json(value);
  });
