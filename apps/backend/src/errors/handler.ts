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
    if (err.details !== undefined) {
      c.var.services?.logger.warn("request rejected", {
        requestId: c.var.requestId,
        code: err.code,
        details: err.details,
      });
    }
    const body: ApiFailure = {
      success: false,
      error: { code: err.code, message: err.message },
    };
    return c.json(body, err.status);
  }

  if (err instanceof HTTPException) {
    c.var.services?.logger.warn("http exception", {
      requestId: c.var.requestId,
      status: err.status,
      message: err.message,
    });
    return c.json<ApiFailure>(
      {
        success: false,
        error: {
          code: ERROR_CODES.BAD_REQUEST,
          message: "We could not process that request. Please try again.",
        },
      },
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
      error: { code: ERROR_CODES.INTERNAL, message: "Something went wrong. Please try again." },
    },
    500,
  );
};

export const notFoundHandler: NotFoundHandler<AppEnv> = (c) =>
  c.json<ApiFailure>(
    {
      success: false,
      error: { code: ERROR_CODES.NOT_FOUND, message: "The requested item was not found." },
    },
    404,
  );
