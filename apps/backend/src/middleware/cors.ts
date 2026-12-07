import { cors } from "hono/cors";
import { createMiddleware } from "hono/factory";
import type { AppEnv } from "../types.ts";

/** CORS driven by the CORS_ORIGINS var (comma-separated). Credentials allowed for auth cookies. */
export const corsMiddleware = createMiddleware<AppEnv>((c, next) => {
  const allowed = c.var.services.config.CORS_ORIGINS;
  return cors({
    origin: (origin) => (allowed.includes(origin) ? origin : null),
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization", "X-No-Cache"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    maxAge: 600,
  })(c, next);
});
