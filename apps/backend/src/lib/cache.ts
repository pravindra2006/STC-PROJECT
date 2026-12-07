import { Redis } from "@upstash/redis";
import type { Logger } from "./logger.ts";

/**
 * Two-tier cache.
 *   L1: per-isolate in-memory Map (0 ms), TTL capped at 60 s, bounded size.
 *   L2: Upstash Redis over REST, reads raced against a 400 ms timeout.
 *
 * Invalidation is namespace-based: every L2 key is indexed in a Redis SET
 * `cache-ns:{namespace}`, so `invalidate()` never needs a `KEYS *` scan.
 *
 * Writes return a promise — hand it to `executionCtx.waitUntil()` so the response
 * is never delayed by Redis and the write is not cancelled when the response ends.
 */
export interface Cache {
  readonly l2Enabled: boolean;
  get<T>(namespace: string, key: string): Promise<T | null>;
  set(namespace: string, key: string, value: unknown, ttlSeconds: number): Promise<void>;
  invalidate(...namespaces: string[]): Promise<void>;
}

const L1_MAX_TTL_MS = 60_000;
const L1_MAX_ENTRIES = 500;
const L2_READ_TIMEOUT_MS = 400;

type L1Entry = { value: unknown; expiresAt: number };
const l1 = new Map<string, L1Entry>();

const fullKey = (ns: string, key: string) => `cache:${ns}:${key}`;
const nsIndexKey = (ns: string) => `cache-ns:${ns}`;

function l1Set(k: string, value: unknown, ttlSeconds: number) {
  if (l1.size >= L1_MAX_ENTRIES) {
    const oldest = l1.keys().next().value;
    if (oldest !== undefined) l1.delete(oldest);
  }
  l1.set(k, {
    value,
    expiresAt: Date.now() + Math.min(ttlSeconds * 1000, L1_MAX_TTL_MS),
  });
}

export function createCache(opts: {
  enabled: boolean;
  redisUrl: string | undefined;
  redisToken: string | undefined;
  logger: Logger;
}): Cache {
  const redis =
    opts.enabled && opts.redisUrl && opts.redisToken
      ? new Redis({ url: opts.redisUrl, token: opts.redisToken })
      : null;
  const log = opts.logger.child({ component: "cache" });

  return {
    l2Enabled: redis !== null,

    async get<T>(ns: string, key: string): Promise<T | null> {
      if (!opts.enabled) return null;
      const k = fullKey(ns, key);

      const mem = l1.get(k);
      if (mem && mem.expiresAt > Date.now()) return mem.value as T;
      if (mem) l1.delete(k);

      if (!redis) return null;
      try {
        const timeout = new Promise<null>((r) =>
          setTimeout(() => r(null), L2_READ_TIMEOUT_MS),
        );
        const value = await Promise.race([redis.get<T>(k), timeout]);
        if (value !== null && value !== undefined) {
          l1Set(k, value, L1_MAX_TTL_MS / 1000);
          return value;
        }
      } catch (err) {
        log.warn("L2 read failed", { key: k, err });
      }
      return null;
    },

    async set(ns, key, value, ttlSeconds) {
      if (!opts.enabled) return;
      const k = fullKey(ns, key);
      l1Set(k, value, ttlSeconds);
      if (!redis) return;
      try {
        await redis
          .pipeline()
          .set(k, value, { ex: ttlSeconds })
          .sadd(nsIndexKey(ns), k)
          .expire(nsIndexKey(ns), 86_400)
          .exec();
      } catch (err) {
        log.warn("L2 write failed", { key: k, err });
      }
    },

    async invalidate(...namespaces) {
      for (const ns of namespaces) {
        const prefix = `cache:${ns}:`;
        for (const k of l1.keys()) if (k.startsWith(prefix)) l1.delete(k);

        if (!redis) continue;
        try {
          const keys = await redis.smembers(nsIndexKey(ns));
          await redis.del(nsIndexKey(ns), ...keys);
        } catch (err) {
          log.error("L2 invalidate failed", { namespace: ns, err });
        }
      }
    },
  };
}
