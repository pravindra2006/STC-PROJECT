import { createMiddleware } from "hono/factory";
import {
  ForbiddenError,
  PayloadTooLargeError,
  TooManyRequestsError,
} from "../errors/app-error.ts";
import type { AppEnv } from "../types.ts";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const JSON_BODY_MAX_BYTES = 1024 * 1024; // 1 MB
const MEDIA_BODY_MAX_BYTES = 18 * 1024 * 1024; // 18 MB

const RATE_WINDOW_MS = 60_000;
const WRITE_LIMIT_PER_MIN = 150;
const UPLOAD_LIMIT_PER_MIN = 40;

type RateBucket = { count: number; resetAt: number };
const rateBuckets = new Map<string, RateBucket>();

function extractOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

function pruneExpiredBuckets(now: number) {
  if (rateBuckets.size < 250) return;
  for (const [k, bucket] of rateBuckets) {
    if (bucket.resetAt <= now) rateBuckets.delete(k);
  }
}

/** Prevents browsers and edge/proxy caches from caching sensitive admin data. */
export const adminSecurityHeaders = createMiddleware<AppEnv>(async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store, no-cache, must-revalidate, private");
  c.header("Pragma", "no-cache");
  c.header("Vary", "Cookie");
});

/**
 * Verifies Origin / Referer on mutating admin requests against trusted origins
 * as CSRF defense-in-depth alongside SameSite=Lax session cookies.
 */
export const adminOriginGuard = createMiddleware<AppEnv>(async (c, next) => {
  if (MUTATING_METHODS.has(c.req.method)) {
    const config = c.var.services.config;
    const allowedOrigins = new Set<string>();
    for (const origin of config.CORS_ORIGINS) {
      const parsed = extractOrigin(origin);
      if (parsed) allowedOrigins.add(parsed);
    }
    const authOrigin = extractOrigin(config.BETTER_AUTH_URL);
    if (authOrigin) allowedOrigins.add(authOrigin);

    const requestOrigin = extractOrigin(c.req.header("Origin"));
    const refererOrigin = extractOrigin(c.req.header("Referer"));
    const presentedOrigin = requestOrigin ?? refererOrigin;

    if (c.req.header("Origin") && !requestOrigin) {
      throw new ForbiddenError("Invalid request Origin header.");
    }
    if (presentedOrigin && !allowedOrigins.has(presentedOrigin)) {
      throw new ForbiddenError("Untrusted request origin.");
    }
  }

  await next();
});

/** Rejects oversized admin write payloads before body buffering runs. */
export const adminBodyLimit = createMiddleware<AppEnv>(async (c, next) => {
  if (MUTATING_METHODS.has(c.req.method)) {
    const contentLengthHeader = c.req.header("Content-Length");
    if (contentLengthHeader) {
      const declaredBytes = Number(contentLengthHeader);
      const isUpload = c.req.path.endsWith("/media/upload");
      const maxBytes = isUpload ? MEDIA_BODY_MAX_BYTES : JSON_BODY_MAX_BYTES;
      if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
        throw new PayloadTooLargeError(
          `Request payload exceeds limit (${isUpload ? "18 MB" : "1 MB"}).`,
        );
      }
    }
  }
  await next();
});

/** Sliding per-minute write rate limiter scoped per admin user inside the Worker isolate. */
export const adminRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  if (MUTATING_METHODS.has(c.req.method)) {
    const now = Date.now();
    pruneExpiredBuckets(now);

    const userId = c.var.user?.id ?? "anonymous";
    const isUpload = c.req.path.endsWith("/media/upload");
    const bucketKey = `${userId}:${isUpload ? "upload" : "write"}`;
    const limit = isUpload ? UPLOAD_LIMIT_PER_MIN : WRITE_LIMIT_PER_MIN;

    const current = rateBuckets.get(bucketKey);
    if (!current || current.resetAt <= now) {
      rateBuckets.set(bucketKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    } else if (current.count >= limit) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      c.header("Retry-After", String(retryAfterSec));
      throw new TooManyRequestsError();
    } else {
      current.count += 1;
    }
  }

  await next();
});

/** Emits structured audit logs with actor, route, status, and duration for all admin writes. */
export const adminAuditLogger = createMiddleware<AppEnv>(async (c, next) => {
  if (!MUTATING_METHODS.has(c.req.method)) {
    await next();
    return;
  }

  const startedAt = performance.now();
  try {
    await next();
  } finally {
    const durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
    c.var.services.logger.info("admin.mutation", {
      requestId: c.var.requestId,
      adminUserId: c.var.user?.id ?? null,
      adminEmail: c.var.user?.email ?? null,
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs,
    });
  }
});
