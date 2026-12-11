import { QueueTimeoutError } from "./limiter.ts";

/** Errors raised BEFORE the statement reached the database — always safe to retry. */
const PRE_EXECUTION_PATTERNS = [
  "Failed to acquire permit",
  "Too many database connection attempts",
  "rate limit",
];

/** Transport errors where the statement may or may not have run — retry reads only. */
const TRANSPORT_PATTERNS = [
  "fetch failed",
  "ECONNRESET",
  "ETIMEDOUT",
  "socket hung up",
  "connection closed",
  "closed unexpectedly",
  "NeonDbError",
  "NeonHttpError",
  "HTTP status 5",
  "Can't reach database server",
];

const READ_OPERATIONS = new Set([
  "findUnique",
  "findUniqueOrThrow",
  "findFirst",
  "findFirstOrThrow",
  "findMany",
  "count",
  "aggregate",
  "groupBy",
  "$queryRaw",
  "$queryRawUnsafe",
]);

function messageOf(err: unknown): string {
  if (err instanceof Error) return `${err.message} ${String(err.cause ?? "")}`;
  return String(err);
}

export function isRetryable(err: unknown, operation: string): boolean {
  if (err instanceof QueueTimeoutError) return true;
  const msg = messageOf(err);
  if (PRE_EXECUTION_PATTERNS.some((p) => msg.includes(p))) return true;
  // Never blindly retry a write after a transport error: it may have committed.
  return (
    READ_OPERATIONS.has(operation) && TRANSPORT_PATTERNS.some((p) => msg.includes(p))
  );
}

export type RetryOptions = {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
};

export async function withRetry<T>(
  fn: () => Promise<T>,
  operation: string,
  { maxAttempts, baseDelayMs, maxDelayMs }: RetryOptions,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= maxAttempts || !isRetryable(err, operation)) throw err;
      const slotOffset = (operation.length * 17 + attempt * 13) % Math.max(1, baseDelayMs);
      const backoff = baseDelayMs * 2 ** (attempt - 1) + slotOffset;
      await new Promise((r) => setTimeout(r, Math.min(backoff, maxDelayMs)));
    }
  }
}
