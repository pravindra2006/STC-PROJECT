import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../types.ts";

type CacheOptions = {
  /** Invalidation group, e.g. "products". Call `cache.invalidate("products")` after writes. */
  namespace: string;
  ttlSeconds?: number;
};

function isBypass(headers: Headers): boolean {
  const flag = headers.get("x-no-cache")?.toLowerCase();
  if (flag === "1" || flag === "true") return true;
  const cc = headers.get("cache-control")?.toLowerCase() ?? "";
  return cc.includes("no-cache") || cc.includes("no-store");
}

/**
 * Response cache for PUBLIC, non-personalized GET endpoints only.
 * Never put this on routes whose output depends on the signed-in user.
 * Admin panel requests send `X-No-Cache: 1` to always read fresh data.
 */
export const cacheResponse = ({ namespace, ttlSeconds = 300 }: CacheOptions) =>
  createMiddleware<AppEnv>(async (c, next) => {
    if (c.req.method !== "GET") return next();

    if (isBypass(c.req.raw.headers)) {
      await next();
      c.header("Cache-Control", "no-store");
      c.header("X-Cache", "BYPASS");
      return;
    }

    const { cache } = c.var.services;
    const url = new URL(c.req.url);
    const key = `${url.pathname}${url.search}`;

    const hit = await cache.get<unknown>(namespace, key);
    if (hit !== null) {
      c.header("X-Cache", "HIT");
      return c.json(hit);
    }

    await next();
    c.header("X-Cache", "MISS");

    if (c.res.status >= 200 && c.res.status < 300) {
      const body: unknown = await c.res.clone().json();
      c.executionCtx.waitUntil(cache.set(namespace, key, body, ttlSeconds));
    }
  });
