import type { Role } from "@repo/shared";
import { createMiddleware } from "hono/factory";
import { ForbiddenError, UnauthorizedError } from "../errors/app-error.ts";
import type { AppEnv } from "../types.ts";

/** Resolves the Better Auth session (if any) into `c.var.user` / `c.var.session`. Never rejects. */
export const loadSession = createMiddleware<AppEnv>(async (c, next) => {
  const result = await c.var.services.auth.api.getSession({ headers: c.req.raw.headers });
  c.set("user", result?.user ?? null);
  c.set("session", result?.session ?? null);
  await next();
});

/** 401 unless signed in. Includes `loadSession`. */
export const requireAuth = createMiddleware<AppEnv>(async (c, next) => {
  await loadSession(c, async () => {});
  if (!c.var.user) throw new UnauthorizedError();
  await next();
});

/** 401 unless signed in, 403 unless the user has one of `roles`. */
export const requireRole = (...roles: Role[]) =>
  createMiddleware<AppEnv>(async (c, next) => {
    await requireAuth(c, async () => {});
    const role = c.var.user?.role as Role | undefined;
    if (!role || !roles.includes(role)) throw new ForbiddenError();
    await next();
  });
