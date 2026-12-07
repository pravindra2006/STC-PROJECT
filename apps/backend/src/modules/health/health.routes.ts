import type { Health } from "@repo/shared";
import { Hono } from "hono";
import { ok } from "../../lib/http.ts";
import type { AppEnv } from "../../types.ts";

export const healthRoutes = new Hono<AppEnv>()
  /** Liveness: no dependencies touched. */
  .get("/", (c) =>
    ok(c, {
      status: "ok",
      environment: c.var.services.config.APP_ENV,
      time: new Date().toISOString(),
    }),
  )
  /** Readiness: pings the database (and reports cache mode). */
  .get("/ready", async (c) => {
    const { db, cache, config, logger } = c.var.services;
    let database: Health["checks"]["database"] = "up";
    try {
      await db.$queryRaw`SELECT 1`;
    } catch (err) {
      logger.warn("readiness: database down", { err });
      database = "down";
    }
    const health: Health = {
      status: database === "up" ? "ok" : "degraded",
      environment: config.APP_ENV,
      timestamp: new Date().toISOString(),
      checks: { database, cache: cache.l2Enabled ? "up" : "disabled" },
    };
    return ok(c, health, database === "up" ? 200 : 503);
  });
