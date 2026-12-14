import { Ratelimit } from "@upstash/ratelimit";
import type { Redis } from "@upstash/redis";
import type { Context } from "hono";
import { TooManyRequestsError } from "../errors/app-error.ts";
import type { AppEnv } from "../types.ts";

export type RateLimitPolicy = "adminWrite" | "adminUpload" | "publicReview" | "publicUpload";

type PolicyConfig = {
  requests: number;
  window: `${number} s` | `${number} m`;
  windowMs: number;
  message: string;
};

const POLICIES: Record<RateLimitPolicy, PolicyConfig> = {
  adminWrite: {
    requests: 150,
    window: "60 s",
    windowMs: 60_000,
    message: "You're making changes too quickly. Please wait a moment and try again.",
  },
  adminUpload: {
    requests: 40,
    window: "60 s",
    windowMs: 60_000,
    message: "Too many photo uploads right now. Please wait a moment.",
  },
  publicReview: {
    requests: 8,
    window: "5 m",
    windowMs: 5 * 60_000,
    message: "Too many review submissions. Please try again in a moment.",
  },
  publicUpload: {
    requests: 12,
    window: "5 m",
    windowMs: 5 * 60_000,
    message: "Too many image uploads. Please try again in a moment.",
  },
};

export interface RateLimiter {
  enforce(c: Context<AppEnv>, policy: RateLimitPolicy, identifier: string): Promise<void>;
}

/**
 * Shared distributed rate limiter powered by `@upstash/ratelimit` (sliding window
 * across Worker isolates when Redis is configured) with an isolate-memory fallback.
 */
export function createRateLimiter(redis: Redis | null): RateLimiter {
  const upstashLimiters: Partial<Record<RateLimitPolicy, Ratelimit>> = redis
    ? {
        adminWrite: new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(
            POLICIES.adminWrite.requests,
            POLICIES.adminWrite.window,
          ),
          prefix: "stc-rl:admin-write",
        }),
        adminUpload: new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(
            POLICIES.adminUpload.requests,
            POLICIES.adminUpload.window,
          ),
          prefix: "stc-rl:admin-upload",
        }),
        publicReview: new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(
            POLICIES.publicReview.requests,
            POLICIES.publicReview.window,
          ),
          prefix: "stc-rl:public-review",
        }),
        publicUpload: new Ratelimit({
          redis,
          limiter: Ratelimit.slidingWindow(
            POLICIES.publicUpload.requests,
            POLICIES.publicUpload.window,
          ),
          prefix: "stc-rl:public-upload",
        }),
      }
    : {};

  const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

  function pruneExpired(now: number) {
    if (memoryBuckets.size < 300) return;
    for (const [k, bucket] of memoryBuckets) {
      if (bucket.resetAt <= now) memoryBuckets.delete(k);
    }
  }

  return {
    async enforce(c, policy, identifier) {
      const cfg = POLICIES[policy];
      const limiter = upstashLimiters[policy];

      if (limiter) {
        try {
          const result = await limiter.limit(identifier);
          if (!result.success) {
            const retrySec = Math.max(
              1,
              Math.ceil((result.reset - Date.now()) / 1000),
            );
            c.header("Retry-After", String(retrySec));
            throw new TooManyRequestsError(cfg.message);
          }
          return;
        } catch (err) {
          if (err instanceof TooManyRequestsError) throw err;
          // Fall back to isolate-local bucket if Redis is unreachable
        }
      }

      const now = Date.now();
      pruneExpired(now);
      const bucketKey = `${policy}:${identifier}`;
      const bucket = memoryBuckets.get(bucketKey);

      if (!bucket || bucket.resetAt <= now) {
        memoryBuckets.set(bucketKey, { count: 1, resetAt: now + cfg.windowMs });
        return;
      }

      if (bucket.count >= cfg.requests) {
        const retrySec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
        c.header("Retry-After", String(retrySec));
        throw new TooManyRequestsError(cfg.message);
      }

      bucket.count += 1;
    },
  };
}

export function getClientIp(c: Context<AppEnv>): string {
  return (
    c.req.header("cf-connecting-ip") ??
    c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}
