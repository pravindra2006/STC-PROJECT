import { createMiddleware } from "hono/factory";
import { getServices } from "../lib/container.ts";
import type { AppEnv } from "../types.ts";

/** Attaches the per-isolate service container to `c.var.services`. Must run first. */
export const servicesMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  c.set("services", getServices(c.env));
  c.set("user", null);
  c.set("session", null);
  await next();
});
