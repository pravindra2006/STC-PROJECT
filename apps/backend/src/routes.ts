import { Hono } from "hono";
import { adminRoutes } from "./modules/admin/admin.routes.ts";
import { authRoutes } from "./modules/auth/auth.routes.ts";
import { healthRoutes } from "./modules/health/health.routes.ts";
import { mediaRoutes } from "./modules/media/media.routes.ts";
import { storefrontRoutes } from "./modules/storefront/storefront.routes.ts";
import { usersRoutes } from "./modules/users/users.routes.ts";
import type { AppEnv } from "./types.ts";

/** Register every feature module here — one line per module. */
export const apiRoutes = new Hono<AppEnv>()
  .route("/health", healthRoutes)
  .route("/auth", authRoutes)
  .route("/users", usersRoutes)
  .route("/media", mediaRoutes)
  .route("/storefront", storefrontRoutes)
  .route("/admin", adminRoutes);
