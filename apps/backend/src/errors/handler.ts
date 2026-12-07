import * as Sentry from "@sentry/cloudflare";
import { ERROR_CODES, type ApiFailure } from "@repo/shared";
import type { ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { AppEnv } from "../types.ts";
import { AppError } from "./app-error.ts";

/**
 * Global error handler. Only AppError messages reach clients; everything else
 * becomes a generic 500 so DB/stack/infra details never leak.
 */
export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
  if (err instanceof AppError) {
    const body: ApiFailure = {
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    };
    return c.json(body, err.status);
  }

  if (err instanceof HTTPException) {
    return c.json<ApiFailure>(
      { success: false, error: { code: ERROR_CODES.BAD_REQUEST, message: err.message } },
      err.status,
    );
  }

  c.var.services?.logger.error("unhandled error", {
    requestId: c.var.requestId,
    path: c.req.path,
    err,
  });
  Sentry.captureException(err);

  return c.json<ApiFailure>(
    {
      success: false,
      error: { code: ERROR_CODES.INTERNAL, message: "Something went wrong" },
    },
    500,
  );
};

export const notFoundHandler: NotFoundHandler<AppEnv> = (c) =>
  c.json<ApiFailure>(
    {
      success: false,
      error: { code: ERROR_CODES.NOT_FOUND, message: "Route not found" },
    },
    404,
  );
