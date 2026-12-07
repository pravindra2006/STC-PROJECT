import { Hono } from "hono";
import { UnauthorizedError } from "../../errors/app-error.ts";
import { ok } from "../../lib/http.ts";
import { requireAuth } from "../../middleware/auth.ts";
import type { AppEnv } from "../../types.ts";

export const usersRoutes = new Hono<AppEnv>().get("/me", requireAuth, (c) => {
  const user = c.var.user;
  if (!user) throw new UnauthorizedError();
  return ok(c, {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: user.role,
  });
});
