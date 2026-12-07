/**
 * @repo/shared — framework-agnostic code shared by `apps/backend` and `apps/web`.
 *
 * Rules:
 *  - Pure TypeScript + Zod only. No React, no Hono, no Cloudflare/Node APIs.
 *  - Request/response contracts live in `schemas/` so both sides validate the same shape.
 */
export * from "./constants/index.ts";
export * from "./schemas/index.ts";
export * from "./utils/index.ts";
