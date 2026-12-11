import { APP_LOCALE } from "../constants/app.ts";

/** Format an INR amount consistently across web and backend. */
export function formatInr(
  amount: number,
  options: { maxFractionDigits?: number } = {},
): string {
  const maxFractionDigits = options.maxFractionDigits ?? 0;
  return `₹${amount.toLocaleString(APP_LOCALE, { maximumFractionDigits: maxFractionDigits })}`;
}

/** Deterministic 32-bit FNV-1a hash for cache key jitter & partitioning. */
export function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}
