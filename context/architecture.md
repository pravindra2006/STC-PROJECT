# Architecture

## Stack

| Layer           | Technology                                                                     | Where                              |
| --------------- | ------------------------------------------------------------------------------ | ---------------------------------- |
| Monorepo        | Turborepo + Bun workspaces (Bun pinned via `mise.toml`)                        | root                               |
| API             | Hono on Cloudflare Workers (`wrangler dev` locally = real workerd runtime)     | `apps/backend`                     |
| Web             | Vite + React 19 + React Router 7 (data router, lazy routes)                    | `apps/web`                         |
| Server state    | TanStack Query (dedupe, caching, retries)                                      | `apps/web`                         |
| Client state    | Zustand                                                                        | `apps/web/src/stores`              |
| Styling         | CSS Modules per component + global tokens                                      | `apps/web/src/styles`              |
| Validation      | Zod 4 — shared contracts                                                       | `packages/shared`                  |
| Database        | Neon Postgres (Docker Postgres + HTTP proxy locally) + Prisma 7 (`prisma-client` generator, `PrismaNeonHttp` adapter) | `packages/db`                      |
| Auth            | Better Auth (email/password + optional Google), DB sessions, cookie cache      | `apps/backend/src/lib/auth.ts`     |
| Cache           | L1 in-memory + L2 Upstash Redis (REST), namespace invalidation                 | `apps/backend/src/lib/cache.ts`    |
| Media           | Cloudflare R2 + Workers edge cache                                             | `apps/backend/src/modules/media`   |
| Background jobs | Cloudflare Queues (typed messages)                                             | `apps/backend/src/queue`           |
| Scheduled jobs  | Cloudflare Cron Triggers                                                       | `apps/backend/src/cron`            |
| Email           | Resend (Mock provider when no key)                                             | `apps/backend/src/providers/email` |
| Errors          | Sentry (`@sentry/cloudflare`), route error boundaries                          | both apps                          |
| Hosting         | Workers (API) + Workers static assets (SPA)                                    | `wrangler.jsonc` in each app       |

## Workspace boundaries

```
apps/backend     Hono Worker. Owns HTTP API, auth, queue consumer, cron.
apps/web         React SPA. Owns UI, routing, client state. Talks to API over HTTP only.
packages/shared  Zod schemas, API envelope types, constants, pure utils. NO framework/runtime deps.
packages/db      Prisma schema, migrations, seed, client factory. Imported by backend only.
packages/*-config Shared tsconfig / eslint presets.
```

Dependency direction: `web → shared`, `backend → shared, db`. Never `shared → anything`, never `web → db`.

## Backend request lifecycle

```
request → servicesMiddleware (c.var.services = getServices(env))
        → requestId → secureHeaders → cors (/api/*)
        → module router → [validate()] → [requireAuth/requireRole] → [cacheResponse]
        → handler → ok(c, data)              | throw AppError → errorHandler → envelope
```

`getServices(env)` builds — once per isolate — `{ config, logger, db, cache, auth, email, tasks, media }`.
Config is Zod-validated from the Worker `env`; a bad config fails fast with a readable message.

## API contract

- Every response: `{ success: true, data }` or `{ success: false, error: { code, message, details? } }`.
- Error codes: `ERROR_CODES` in `@repo/shared`. Only `AppError` messages reach clients; anything else → generic 500 (+ Sentry).
- Validation errors → 422 `VALIDATION_FAILED` with `details: [{ path, message }]`.
- Lists: `?page&limit` → `{ items, meta }`. No pagination params → all rows, `meta: null`, and **no `count()` query**.

## Environments & config

|                 | Dev                                               | Prod                                          |
| --------------- | ------------------------------------------------- | --------------------------------------------- |
| Worker names    | `stc-backend-dev`, `stc-web-dev`                  | `stc-backend`, `stc-web` (`--env production`) |
| Non-secret vars | `wrangler.jsonc` → `vars`                         | `wrangler.jsonc` → `env.production.vars`      |
| Secrets         | `apps/backend/.dev.vars`                          | `wrangler secret put NAME --env production`   |
| Web public env  | `apps/web/.env.development`                       | `apps/web/.env.production`                    |
| Prisma CLI      | `packages/db/.env` (`DATABASE_URL`, `DIRECT_URL`) | CI / one-off with prod `DIRECT_URL`           |
| Local Postgres  | `docker compose up -d` (`postgres:17-alpine` on `:5432` + `local-neon-http-proxy` on `:4444`) | Neon Cloud (prod) |

Adding a variable: `config/env.ts` schema → `wrangler.jsonc` or `.dev.vars.example` → this file.

**Same-origin topology (recommended):** dev uses the Vite proxy (`/api` → `:8787`). In
production route the backend Worker on `example.com/api/*` and the web Worker on
`example.com/*`. Cookies stay first-party, no CORS, no cross-site cookie workarounds.

## Storage model

- **Postgres (Neon):** all persistent relational data. Better Auth tables: `users`, `sessions`, `accounts`, `verifications`.
- **Redis (Upstash):** ephemeral response cache only. Disabled in dev (`CACHE_ENABLED=false`).
- **R2:** binary media at `{entity}/{id}/{filename}`. `public/assets/` in the web app is only for permanent UI assets (logo, icons).

## Invariants

1. **Edge runtime only.** No Node-only/native modules or TCP clients in the backend. HTTP/REST drivers only.
2. **Neon HTTP: no interactive transactions.** Never `$transaction()`; never `include:`/`select` of relations on create/update/upsert/delete. Write standalone → read relations with `findUnique`. If true atomicity is ever required, add a dedicated websocket/Hyperdrive client for that path — do not work around it.
3. **DB access goes through `@repo/db`'s client.** It enforces max 6 concurrent statements per isolate and retries: reads on transport errors, writes only on pre-execution errors (never risks double writes).
4. **No `process.env` / globals for config in the backend.** Use `c.var.services`.
5. **Secrets never in `wrangler.jsonc` or committed files.**
6. **Handlers do no long-running work.** Enqueue a `TaskMessage`; the consumer does it. Fire-and-forget work uses `c.executionCtx.waitUntil()`, never a dangling promise.
7. **Provider fallbacks.** External services sit behind an interface with a Mock implementation used when credentials are absent.
8. **Caching.** Only public, non-personalized GETs use `cacheResponse({ namespace })`. Every write path calls `cache.invalidate(<namespaces it affects>)`, including cross-entity relations. L1 lives ≤60 s per isolate (other isolates may serve stale data up to that long).
9. **Media read path is strict.** Exact R2 key or 404. No alias guessing, prefix scans or placeholder images. Prefix listing is allowed only when deleting an entity's folder.
10. **Cover vs gallery images stay separate.** Never merge `image` into `galleryImages`; gallery count = `galleryImages.length`, deduped by filename.
11. **Dynamic content is never hardcoded** in the frontend. Fetch it; render loading/empty states.
12. **Type safety.** `strict`, `noUncheckedIndexedAccess`, no `any` (lint error).
