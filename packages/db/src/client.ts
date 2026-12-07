import { PrismaNeonHttp } from "@prisma/adapter-neon";
import { PrismaClient } from "./generated/prisma/client.ts";
import { ConcurrencyLimiter } from "./limiter.ts";
import { withRetry, type RetryOptions } from "./retry.ts";

export type CreateDbOptions = {
  databaseUrl: string;
  /** Max statements in flight per isolate. Default 6. */
  maxConcurrent?: number;
  logQueries?: boolean;
  retry?: Partial<RetryOptions>;
};

const DEFAULT_RETRY: RetryOptions = { maxAttempts: 4, baseDelayMs: 80, maxDelayMs: 2000 };

/**
 * Build a Prisma client for Neon over HTTP, wrapped with a concurrency limiter
 * and safe retry (reads retry on transport errors, writes only on errors that
 * happened before execution).
 *
 * Do not call per request — use `getDb()` which memoizes per isolate.
 */
export function createDb(options: CreateDbOptions) {
  const limiter = new ConcurrencyLimiter(options.maxConcurrent ?? 6, 30_000);
  const retry = { ...DEFAULT_RETRY, ...options.retry };

  const base = new PrismaClient({
    adapter: new PrismaNeonHttp(options.databaseUrl, {}),
    log: options.logQueries ? ["query", "warn", "error"] : ["error"],
  });

  return base.$extends({
    name: "neon-limiter-retry",
    query: {
      async $allOperations({ operation, args, query }) {
        return withRetry(() => limiter.run(() => query(args)), operation, retry);
      },
    },
  });
}

export type Database = ReturnType<typeof createDb>;

let cached: { url: string; db: Database } | undefined;

/** Isolate-scoped singleton. Re-creates only if the connection string changes. */
export function getDb(options: CreateDbOptions): Database {
  if (!cached || cached.url !== options.databaseUrl) {
    cached = { url: options.databaseUrl, db: createDb(options) };
  }
  return cached.db;
}
