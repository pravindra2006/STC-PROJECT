import { Hono } from "hono";
import { etag } from "hono/etag";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { errorHandler, notFoundHandler } from "./errors/handler.ts";
import { corsMiddleware } from "./middleware/cors.ts";
import { servicesMiddleware } from "./middleware/services.ts";
import { apiRoutes } from "./routes.ts";
import type { AppEnv } from "./types.ts";

// Cloudflare Workers / workerd natively compress HTTP responses (gzip/br) based
// on Accept-Encoding; adding `hono/compress` here double-gzips payloads in wrangler dev.
export const app = new Hono<AppEnv>()
  .use("*", servicesMiddleware)
  .use("*", requestId())
  .use("*", secureHeaders())
  .use("/api/storefront/*", etag({ weak: true }))
  .use("/api/*", corsMiddleware)
  .route("/api", apiRoutes);

app.notFound(notFoundHandler);
app.onError(errorHandler);
