import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeonHttp } from "@prisma/adapter-neon";
import { PrismaClient } from "./generated/prisma/client.ts";
import { ConcurrencyLimiter } from "./limiter.ts";
import { withRetry, type RetryOptions } from "./retry.ts";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "db.localtest.me", "postgres"]);
const DEFAULT_NEON_PROXY_PORT = 4444;

function configureNeonEndpoint(databaseUrl: string, proxyPort = DEFAULT_NEON_PROXY_PORT) {
  try {
    const parsed = new URL(databaseUrl);
    if (!LOCAL_HOSTS.has(parsed.hostname)) return;
    neonConfig.fetchEndpoint = (host, _port, opts) => {
      if (LOCAL_HOSTS.has(host)) {
        return `http://${host}:${proxyPort}/sql`;
      }
      const prefix = opts?.jwtAuth ? "apiauth." : "api.";
      return `https://${host.replace(/^[^.]+\./, prefix)}/sql`;
    };
  } catch {
    // Let PrismaNeonHttp surface malformed URL errors directly.
  }
}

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
 * Local Docker Postgres URLs automatically route through the local Neon HTTP proxy
 * on port 4444 (`docker compose up -d`).
 *
 * Do not call per request — use `getDb()` which memoizes per isolate.
 */
export function createDb(options: CreateDbOptions) {
  configureNeonEndpoint(options.databaseUrl);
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
