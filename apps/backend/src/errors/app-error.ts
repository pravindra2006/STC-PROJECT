import { ERROR_CODES, type ErrorCode } from "@repo/shared";
import type { ContentfulStatusCode } from "hono/utils/http-status";

/** Throw these from services/handlers. The global handler turns them into the API envelope. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly status: ContentfulStatusCode,
    readonly code: ErrorCode,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Please check your request and try again.", details?: unknown) {
    super(message, 400, ERROR_CODES.BAD_REQUEST, details);
  }
}

export class ValidationError extends AppError {
  constructor(details: unknown, message = "Please check the entered details and try again.") {
    super(message, 422, ERROR_CODES.VALIDATION_FAILED, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Please sign in to continue.") {
    super(message, 401, ERROR_CODES.UNAUTHORIZED);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to do this.") {
    super(message, 403, ERROR_CODES.FORBIDDEN);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "The requested item could not be found.") {
    super(message, 404, ERROR_CODES.NOT_FOUND);
  }
}

export class ConflictError extends AppError {
  constructor(message = "An item with this name already exists.") {
    super(message, 409, ERROR_CODES.CONFLICT);
  }
}

export class PayloadTooLargeError extends AppError {
  constructor(message = "The file or information you sent is too large.") {
    super(message, 413, ERROR_CODES.BAD_REQUEST);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = "Too many requests right now. Please wait a moment and try again.") {
    super(message, 429, ERROR_CODES.RATE_LIMITED);
  }
}
