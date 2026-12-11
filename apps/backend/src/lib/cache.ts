import { fnv1a32 } from "@repo/shared";
import { Redis } from "@upstash/redis";
import type { Logger } from "./logger.ts";

/**
 * Two-tier cache with deterministic avalanche jitter and two-level stampede protection.
 *   L1: per-isolate in-memory Map (0 ms), TTL capped at 60 s, bounded size.
 *   L2: Upstash Redis over REST (local Docker Redis via SRH or Upstash Cloud).
 *
 * Avalanche protection:
 *   TTL = baseTtlSeconds + (fnv1a32(fullKey) % jitterWindow) so keys expire smoothly
 *   over time instead of causing simultaneous database load spikes.
 *
 * Stampede / Dogpile protection:
 *   1. Isolate-level `inFlight` Map coalesces concurrent misses within one isolate.
 *   2. Cross-isolate distributed Redis lock (`SET lock:{key} {owner} NX EX {lockTtl}`)
 *      ensures only ONE request hits Postgres when a key expires under heavy load;
 *      waiting requests poll Redis with bounded deterministic backoff until populated.
 */
export type CacheLoadStatus = "HIT" | "MISS" | "COALESCED";

export interface Cache {
  readonly l2Enabled: boolean;
  readonly redis: Redis | null;
  get<T>(namespace: string, key: string): Promise<T | null>;
  set(namespace: string, key: string, value: unknown, ttlSeconds: number): Promise<void>;
  getOrLoad<T>(
    namespace: string,
    key: string,
    ttlSeconds: number,
    loader: () => Promise<{ cacheable: boolean; value: T }>,
  ): Promise<{ value: T; status: CacheLoadStatus }>;
  invalidate(...namespaces: string[]): Promise<void>;
}

const L1_MAX_TTL_MS = 60_000;
const L1_MAX_ENTRIES = 500;
const L2_READ_TIMEOUT_MS = 400;
const LOCK_TTL_SECONDS = 10;
const LOCK_WAIT_BACKOFF_MS = [30, 50, 75, 100, 125, 150, 200, 250, 300, 350] as const;

const RELEASE_LOCK_LUA =
  'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end';

type L1Entry = { value: unknown; expiresAt: number };
const l1 = new Map<string, L1Entry>();
const inFlight = new Map<string, Promise<unknown>>();

let lockSequence = 0;

const fullKey = (ns: string, key: string) => `cache:${ns}:${key}`;
const lockKeyFor = (k: string) => `lock:${k}`;
const nsIndexKey = (ns: string) => `cache-ns:${ns}`;

function nextLockToken(ns: string): string {
  lockSequence = (lockSequence + 1) % 1_000_000_000;
  return `${ns}:${Date.now()}:${lockSequence}`;
}

/** Deterministic per-key TTL jitter to prevent synchronized mass cache expirations. */
export function computeJitteredTtl(key: string, baseTtlSeconds: number): number {
  const safeBase = Math.max(1, Math.floor(baseTtlSeconds));
  const jitterWindow = Math.max(1, Math.min(120, Math.round(safeBase * 0.2)));
  return safeBase + (fnv1a32(key) % jitterWindow);
}

function l1Get<T>(k: string): T | null {
  const mem = l1.get(k);
  if (!mem) return null;
  if (mem.expiresAt > Date.now()) {
    return mem.value as T;
  }
  l1.delete(k);
  return null;
}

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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

  async function l2Get<T>(k: string): Promise<T | null> {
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
  }

  async function l2Set(ns: string, k: string, value: unknown, ttlSeconds: number) {
    const jitteredTtl = computeJitteredTtl(k, ttlSeconds);
    l1Set(k, value, jitteredTtl);
    if (!redis) return;
    try {
      await redis
        .pipeline()
        .set(k, value, { ex: jitteredTtl })
        .sadd(nsIndexKey(ns), k)
        .expire(nsIndexKey(ns), 86_400)
        .exec();
    } catch (err) {
      log.warn("L2 write failed", { key: k, err });
    }
  }

  async function releaseLock(lockKey: string, ownerToken: string) {
    if (!redis) return;
    try {
      await redis.eval(RELEASE_LOCK_LUA, [lockKey], [ownerToken]);
    } catch (err) {
      log.warn("L2 lock release failed", { lockKey, err });
    }
  }

  async function waitForWinnerValue<T>(k: string): Promise<T | null> {
    if (!redis) return null;
    for (const delayMs of LOCK_WAIT_BACKOFF_MS) {
      await sleep(delayMs);
      const hit = await l2Get<T>(k);
      if (hit !== null) return hit;
    }
    return null;
  }

  return {
    l2Enabled: redis !== null,
    redis,

    async get<T>(ns: string, key: string): Promise<T | null> {
      if (!opts.enabled) return null;
      const k = fullKey(ns, key);
      const mem = l1Get<T>(k);
      if (mem !== null) return mem;
      return l2Get<T>(k);
    },

    async set(ns: string, key: string, value: unknown, ttlSeconds: number) {
      if (!opts.enabled) return;
      await l2Set(ns, fullKey(ns, key), value, ttlSeconds);
    },

    async getOrLoad<T>(
      ns: string,
      key: string,
      ttlSeconds: number,
      loader: () => Promise<{ cacheable: boolean; value: T }>,
    ): Promise<{ value: T; status: CacheLoadStatus }> {
      if (!opts.enabled) {
        const res = await loader();
        return { value: res.value, status: "MISS" };
      }

      const k = fullKey(ns, key);
      const memHit = l1Get<T>(k);
      if (memHit !== null) {
        return { value: memHit, status: "HIT" };
      }

      const existingFlight = inFlight.get(k) as
        | Promise<{ value: T; status: CacheLoadStatus }>
        | undefined;
      if (existingFlight) {
        const res = await existingFlight;
        return { value: res.value, status: "COALESCED" };
      }

      const flightPromise = (async (): Promise<{
        value: T;
        status: CacheLoadStatus;
      }> => {
        const l2Hit = await l2Get<T>(k);
        if (l2Hit !== null) {
          return { value: l2Hit, status: "HIT" };
        }

        if (!redis) {
          const loaded = await loader();
          if (loaded.cacheable) {
            l1Set(k, loaded.value, computeJitteredTtl(k, ttlSeconds));
          }
          return { value: loaded.value, status: "MISS" };
        }

        const lockKey = lockKeyFor(k);
        const ownerToken = nextLockToken(ns);
        let lockAcquired = false;
        try {
          const setResult = await redis.set(lockKey, ownerToken, {
            nx: true,
            ex: LOCK_TTL_SECONDS,
          });
          lockAcquired = setResult === "OK";
        } catch (err) {
          log.warn("L2 lock acquire failed; failing open", { key: k, err });
        }

        if (lockAcquired) {
          try {
            const recheck = await l2Get<T>(k);
            if (recheck !== null) {
              return { value: recheck, status: "HIT" };
            }
            const loaded = await loader();
            if (loaded.cacheable) {
              await l2Set(ns, k, loaded.value, ttlSeconds);
            }
            return { value: loaded.value, status: "MISS" };
          } finally {
            await releaseLock(lockKey, ownerToken);
          }
        }

        const populated = await waitForWinnerValue<T>(k);
        if (populated !== null) {
          return { value: populated, status: "COALESCED" };
        }

        // Fail-open fallback only after wait budget expires if lock holder died
        const loaded = await loader();
        if (loaded.cacheable) {
          await l2Set(ns, k, loaded.value, ttlSeconds);
        }
        return { value: loaded.value, status: "MISS" };
      })();

      inFlight.set(k, flightPromise);
      try {
        return await flightPromise;
      } finally {
        inFlight.delete(k);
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
