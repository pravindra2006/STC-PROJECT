import { Hono } from "hono";
import type { AppEnv } from "../../types.ts";

/** Better Auth owns everything under /api/auth/* (sign-in, sign-up, OAuth callbacks, …). */
export const authRoutes = new Hono<AppEnv>().on(["GET", "POST"], "/*", (c) =>
  c.var.services.auth.handler(c.req.raw),
);
