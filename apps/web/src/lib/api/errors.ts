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

const FRIENDLY: Partial<Record<ApiError["code"], string>> = {
  [ERROR_CODES.UNAUTHORIZED]: "Please sign in to continue.",
  [ERROR_CODES.FORBIDDEN]: "You don't have permission to do that.",
  [ERROR_CODES.NOT_FOUND]: "We couldn't find what you were looking for.",
  [ERROR_CODES.RATE_LIMITED]: "Too many requests. Please wait a moment.",
  [ERROR_CODES.INTERNAL]: "Something went wrong on our side. Please try again.",
  NETWORK: "Network error. Check your connection and try again.",
};

/** User-facing message. The backend already sanitizes messages; this maps codes to copy. */
export function toUserMessage(err: unknown): string {
  if (err instanceof ApiError) return FRIENDLY[err.code] ?? err.message;
  return "Something went wrong. Please try again.";
}
