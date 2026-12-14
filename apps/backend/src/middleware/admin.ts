import { createMiddleware } from "hono/factory";
import { ForbiddenError, PayloadTooLargeError } from "../errors/app-error.ts";
import type { AppEnv } from "../types.ts";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const JSON_BODY_MAX_BYTES = 1024 * 1024; // 1 MB
const MEDIA_BODY_MAX_BYTES = 18 * 1024 * 1024; // 18 MB

function extractOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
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
      throw new ForbiddenError("Action blocked for security reasons. Please refresh the page and try again.");
    }
    if (presentedOrigin && !allowedOrigins.has(presentedOrigin)) {
      throw new ForbiddenError("Action blocked for security reasons. Please refresh the page and try again.");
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
          isUpload
            ? "That image is too large. Please upload a photo under 18 MB."
            : "Too much information in one update. Please shorten long descriptions and try again.",
        );
      }
    }
  }
  await next();
});

/** Distributed sliding-window write rate limiter scoped per admin user. */
export const adminRateLimit = createMiddleware<AppEnv>(async (c, next) => {
  if (MUTATING_METHODS.has(c.req.method)) {
    const userId = c.var.user?.id ?? "anonymous";
    const isUpload = c.req.path.endsWith("/media/upload");
    await c.var.services.rateLimiter.enforce(
      c,
      isUpload ? "adminUpload" : "adminWrite",
      userId,
    );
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
