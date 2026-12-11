import { getDb, type Database } from "@repo/db";
import { loadConfig, type AppConfig, type Bindings } from "../config/env.ts";
import { createEmailProvider, type EmailProvider } from "../providers/email/index.ts";
import { createTaskQueue, type TaskQueue } from "../queue/producer.ts";
import { createAuth, type Auth } from "./auth.ts";
import { createCache, type Cache } from "./cache.ts";
import { createLogger, type Logger } from "./logger.ts";
import { createRateLimiter, type RateLimiter } from "./rate-limit.ts";

/**
 * Everything a handler needs, built from the Worker `env` — no globals, no
 * `process.env` mutation. Memoized per isolate (per env object).
 *
 * Handlers read it via `c.var.services`; queue/cron handlers call `getServices(env)`.
 */
export type Services = {
  config: AppConfig;
  logger: Logger;
  db: Database;
  cache: Cache;
  rateLimiter: RateLimiter;
  auth: Auth;
  email: EmailProvider;
  tasks: TaskQueue;
  media: R2Bucket;
};

const containers = new WeakMap<object, Services>();

export function getServices(env: Bindings): Services {
  const existing = containers.get(env);
  if (existing) return existing;

  const config = loadConfig(env);
  const isDev = config.APP_ENV === "development";
  const logger = createLogger({ env: config.APP_ENV }, isDev ? "debug" : "info");
  const db = getDb({ databaseUrl: config.DATABASE_URL });
  const tasks = createTaskQueue(env.TASK_QUEUE);
  const cache = createCache({
    enabled: config.CACHE_ENABLED,
    redisUrl: config.UPSTASH_REDIS_REST_URL,
    redisToken: config.UPSTASH_REDIS_REST_TOKEN,
    logger,
  });

  const services: Services = {
    config,
    logger,
    db,
    tasks,
    media: env.MEDIA_BUCKET,
    email: createEmailProvider(config, logger),
    cache,
    rateLimiter: createRateLimiter(cache.redis),
    auth: createAuth({ config, db, tasks }),
  };

  containers.set(env, services);
  return services;
}
