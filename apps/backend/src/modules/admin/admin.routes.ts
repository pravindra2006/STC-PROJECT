import { Hono } from "hono";
import {
  adminAuditLogger,
  adminBodyLimit,
  adminOriginGuard,
  adminRateLimit,
  adminSecurityHeaders,
} from "../../middleware/admin.ts";
import { requireRole } from "../../middleware/auth.ts";
import type { AppEnv } from "../../types.ts";
import { adminCatalogRoutes } from "./catalog.routes.ts";
import { adminCmsRoutes } from "./cms.routes.ts";
import { adminCommunityRoutes } from "./community.routes.ts";
import { adminMediaRoutes } from "./media.routes.ts";
import { adminOffersRoutes } from "./offers.routes.ts";
import { adminStatsRoutes } from "./stats.routes.ts";

export const adminRoutes = new Hono<AppEnv>()
  .use("*", adminSecurityHeaders)
  .use("*", requireRole("ADMIN"))
  .use("*", adminOriginGuard)
  .use("*", adminBodyLimit)
  .use("*", adminRateLimit)
  .use("*", adminAuditLogger)
  .route("/stats", adminStatsRoutes)
  .route("/media", adminMediaRoutes)
  .route("/catalog", adminCatalogRoutes)
  .route("/offers", adminOffersRoutes)
  .route("/cms", adminCmsRoutes)
  .route("/community", adminCommunityRoutes);
