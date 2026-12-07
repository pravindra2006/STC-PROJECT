import { Hono } from "hono";
import { requestId } from "hono/request-id";
import { secureHeaders } from "hono/secure-headers";
import { errorHandler, notFoundHandler } from "./errors/handler.ts";
import { corsMiddleware } from "./middleware/cors.ts";
import { servicesMiddleware } from "./middleware/services.ts";
import { apiRoutes } from "./routes.ts";
import type { AppEnv } from "./types.ts";

export const app = new Hono<AppEnv>()
  .use("*", servicesMiddleware)
  .use("*", requestId())
  .use("*", secureHeaders())
  .use("/api/*", corsMiddleware)
  .route("/api", apiRoutes);

app.notFound(notFoundHandler);
app.onError(errorHandler);
