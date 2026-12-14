import { ERROR_CODES, type ErrorCode } from "@repo/shared";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: ErrorCode | "NETWORK",
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const FRIENDLY: Record<ApiError["code"], string> = {
  [ERROR_CODES.UNAUTHORIZED]: "Please sign in to continue.",
  [ERROR_CODES.FORBIDDEN]: "You don't have permission to view or change this.",
  [ERROR_CODES.NOT_FOUND]: "We couldn't find what you were looking for.",
  [ERROR_CODES.VALIDATION_FAILED]: "Please double-check the information and try again.",
  [ERROR_CODES.BAD_REQUEST]: "Please check the entered details and try again.",
  [ERROR_CODES.CONFLICT]: "An item with that name already exists. Please choose a different name.",
  [ERROR_CODES.RATE_LIMITED]: "Too many requests right now. Please wait a moment and try again.",
  [ERROR_CODES.INTERNAL]: "Something went wrong on our side. Please try again shortly.",
  NETWORK: "Connection issue. Please check your internet and try again.",
};

/**
 * Always returns safe, non-technical customer-facing error copy so backend
 * diagnostics, status codes, or schema internals never reach the UI.
 */
export function toUserMessage(err: unknown): string {
  if (err instanceof ApiError) {
    return FRIENDLY[err.code] ?? FRIENDLY[ERROR_CODES.INTERNAL];
  }
  return "Something went wrong. Please try again.";
}
