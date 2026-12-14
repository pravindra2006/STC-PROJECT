import {
  StorefrontHomeSectionsResponseSchema,
  type StorefrontHomeSectionsResponse,
} from "@repo/shared";
import { api } from "./client";

type PendingRequest = {
  resolve: (data: StorefrontHomeSectionsResponse) => void;
  reject: (err: unknown) => void;
};

const pendingByKey = new Map<string, PendingRequest[]>();
let flushTimer: number | null = null;

async function flushBatch() {
  flushTimer = null;
  if (pendingByKey.size === 0) return;

  const entries = Array.from(pendingByKey.entries());
  pendingByKey.clear();

  // Sort deterministically so query keys & Redis cache keys remain canonical across clients.
  const keys = entries.map(([key]) => key).sort();

  try {
    const data = await api.get<StorefrontHomeSectionsResponse>(
      "/storefront/home/sections",
      {
        query: { keys: keys.join(",") },
        schema: StorefrontHomeSectionsResponseSchema,
      },
    );
    for (const [, waiters] of entries) {
      for (const w of waiters) w.resolve(data);
    }
  } catch (err) {
    for (const [, waiters] of entries) {
      for (const w of waiters) w.reject(err);
    }
  }
}

/**
 * Coalesces simultaneous below-the-fold home section requests fired inside a
 * 16 ms animation-frame micro-window into one deterministic `GET /storefront/home/sections?keys=...` call.
 */
export function fetchBatchedHomeSection(
  sectionKey: string,
): Promise<StorefrontHomeSectionsResponse> {
  return new Promise((resolve, reject) => {
    const waiters = pendingByKey.get(sectionKey);
    if (waiters) {
      waiters.push({ resolve, reject });
    } else {
      pendingByKey.set(sectionKey, [{ resolve, reject }]);
    }

    if (flushTimer === null) {
      if (typeof window !== "undefined") {
        flushTimer = window.setTimeout(() => {
          void flushBatch();
        }, 16);
      } else {
        void flushBatch();
      }
    }
  });
}
