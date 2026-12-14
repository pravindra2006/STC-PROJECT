# Architecture

## Stack

| Layer           | Technology                                                                                                          | Where                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Monorepo        | Turborepo + Bun workspaces (Bun pinned via `mise.toml`)                                                             | root                               |
| API             | Hono on Cloudflare Workers (`wrangler dev` locally = real workerd runtime + native HTTP compression), `hono/etag`     | `apps/backend`                     |
| Web             | Vite + React 19 + React Router 7 (data router, lazy routes), `@radix-ui/react-dialog`, `react-intersection-observer` | `apps/web`                         |
| Server state    | TanStack Query (dedupe, `useInfiniteQuery` scroll pagination, caching, retries)                                     | `apps/web`                         |
| Client state    | Zustand                                                                                                             | `apps/web/src/stores`              |
| Styling         | CSS Modules per shared component + global tokens (`tokens.css`)                                                     | `apps/web/src/styles`              |
| Validation      | Zod 4 — shared contracts & pure format/delivery utilities                                                           | `packages/shared`                  |
| Database        | Neon Postgres (Docker Postgres + HTTP proxy locally) + Prisma 7 (`prisma-client`, `PrismaNeonHttp` adapter)         | `packages/db`                      |
| Auth            | Better Auth (email/password + optional Google), DB sessions, cookie cache                                           | `apps/backend/src/lib/auth.ts`     |
| Cache           | L1 isolate Map + L2 Upstash Redis REST (Docker `redis` + `serverless-redis-http` locally), jitter + stampede lock    | `apps/backend/src/lib/cache.ts`    |
| Rate limiting   | `@upstash/ratelimit` (Redis-backed across isolates when L2 enabled; shared deterministic fallback locally/offline)   | `apps/backend/src/lib/rate-limit.ts` |
| Media           | Cloudflare R2 + Workers edge cache + client WebP compression (`browser-image-compression`)                          | `apps/backend/src/modules/media`   |
| Background jobs | Cloudflare Queues (typed messages)                                                                                  | `apps/backend/src/queue`           |
| Scheduled jobs  | Cloudflare Cron Triggers                                                                                            | `apps/backend/src/cron`            |
| Email           | Resend (Mock provider when no key)                                                                                  | `apps/backend/src/providers/email` |
| Errors          | Sentry (`@sentry/cloudflare`), route error boundaries                                                               | both apps                          |
| Hosting         | Workers (API) + Workers static assets (SPA with precompressed `.gz`/`.br` assets)                                   | `wrangler.jsonc` in each app       |

## Workspace boundaries

```
apps/backend     Hono Worker. Owns HTTP API, auth, queue consumer, cron.
apps/web         React SPA. Owns UI, routing, client state. Talks to API over HTTP only.
packages/shared  Zod schemas, API envelope types, constants, pure utils (formatInr, delivery dates). NO framework/runtime deps.
packages/db      Prisma schema, migrations, seed, client factory. Imported by backend only.
packages/*-config Shared tsconfig / eslint presets.
```

Dependency direction: `web → shared`, `backend → shared, db`. Never `shared → anything`, never `web → db`.

## Backend request lifecycle

```
request → servicesMiddleware (c.var.services = getServices(env))
        → requestId → secureHeaders → etag (native edge gzip/br)
        → cors (/api/*) → module router → [validate()] → [rateLimit()]
        → [requireAuth/requireRole] → [cacheResponse (L1 + L2 + single-flight + Redis SET NX lock)]
        → handler → ok(c, data)              | throw AppError → errorHandler → envelope
```

`getServices(env)` builds — once per isolate — `{ config, logger, db, cache, rateLimiter, auth, email, tasks, media }`.
Config is Zod-validated from the Worker `env`; a bad config fails fast with a readable message.

## Resilient Redis Caching, Stampede & Avalanche Protection

1. **Two-tier cache (`apps/backend/src/lib/cache.ts`)**:
   - **L1 (per-isolate Map)**: 0 ms hit, bounded (`L1_MAX_ENTRIES = 500`), short TTL (`<= 60 s`) so isolates converge quickly after invalidation.
   - **L2 (Upstash Redis over HTTP REST)**: shared across all isolates. Locally backed by Docker `redis:7-alpine` + `hiett/serverless-redis-http` (`:8079`); in production backed by Upstash Redis Cloud.
   - **Namespace indexing**: every key under `namespace` is indexed in `cache-ns:{namespace}` SET so writes invalidate exact affected namespaces without `KEYS *` scans.
2. **Cache Avalanche Prevention (Deterministic TTL Jitter)**:
   - Never assign identical fixed TTLs across keys (which causes synchronized mass expirations and DB spikes).
   - Compute TTL as `baseTtlSeconds + (fnv1a32(fullKey) % jitterWindowSeconds)` (20% spread by default, deterministic per key) so keys expire smoothly over time without introducing non-determinism.
3. **Cache Stampede / Dogpile Prevention (Single-Flight + Distributed Mutex)**:
   - **Within an isolate**: `inFlight` Map coalesces concurrent cache misses for the same key so at most one async loader runs per isolate.
   - **Across isolates**: on L1+L2 miss, `cacheResponse` / `cache.getOrLoad()` acquires a distributed Redis lock `SET lock:{fullKey} {ownerToken} NX EX {lockTtlSeconds}`.
     - **Lock winner**: re-checks L2 once, queries DB once, writes L2 (with jittered TTL) + L1 *before* releasing the lock via an owner-checked Lua `EVAL` script (`if get == token then del`).
     - **Lock losers (e.g., 999 concurrent requests)**: do **not** hit Postgres; they wait/poll L2 (`redis.get`) with bounded deterministic backoff until the winner populates Redis, then serve the cached response and warm local L1. Only if the lock holder fails past the wait budget does a single caller fail-open to DB.

## Progressive Loading, Load Priority, Compaction & Compression

1. **Priority Tiers & Scroll Lazy Loading (Viewport + Buffer)**:
   - **Priority 1 (Above-the-fold critical)**: `GET /api/storefront/shell`, home above-the-fold band (`GET /api/storefront/home?band=above`), hero media (`loading="eager"`, `decoding="sync"`, `fetchPriority="high"`), and preloaded primary fonts.
   - **Priority 2 (Viewport + Buffer on scroll)**: below-the-fold sections and catalog secondary blocks observe scroll position with `react-intersection-observer` (`rootMargin: "1200px 0px"` to `"2200px 0px"` — ~2 viewports ahead of scroll), rendering layout-matched shimmer skeletons until loaded so slow scroll never stalls on unhydrated placeholders, while triggering TanStack Query (section batching for homepage and deferred queries for `/products` & `/products/:slug` below-the-fold content) alongside parallel `React.lazy` component chunk preloading.
   - **Priority 3 (Below-fold / idle)**: below-the-fold images use `loading="lazy"`, `decoding="async"`, `fetchPriority="low"`, and `content-visibility: auto`.
2. **Request Compaction & Payload Slimming**:
   - Concurrent section requests triggered together (e.g., fast scroll bringing multiple below-the-fold bands into buffer at once) are compacted over a short micro-window (`16 ms`) into a single sorted deterministic batch request (`GET /api/storefront/home/sections?keys=...`), preserving cacheability in Redis and HTTP caches.
   - TanStack Query deduplicates identical in-flight query keys automatically.
3. **HTTP & Asset Compression**:
   - Cloudflare Workers (`workerd` locally and Cloudflare edge in prod) natively negotiates gzip/brotli compression per `Accept-Encoding` without `hono/compress` double-compression; API applies `hono/etag` (`304 Not Modified` for unchanged cached JSON).
   - Web static builds emit pre-compressed `.gz` and `.br` bundles via `vite-plugin-compression2` alongside manual vendor chunks.

## API contract

- Every response: `{ success: true, data }` or `{ success: false, error: { code, message, details? } }`.
- Error codes: `ERROR_CODES` in `@repo/shared`. Only `AppError` messages reach clients; anything else → generic 500 (+ Sentry).
- Validation errors → 422 `VALIDATION_FAILED` with `details: [{ path, message }]`.
- Lists: `?page&limit` → `{ items, meta }`. No pagination params → all rows, `meta: null`, and **no `count()` query**.

## Environments & Local Docker Compose

|                 | Dev                                                                                       | Prod                                          |
| --------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| Worker names    | `stc-backend-dev`, `stc-web-dev`                                                          | `stc-backend`, `stc-web` (`--env production`) |
| Non-secret vars | `wrangler.jsonc` → `vars` (`CACHE_ENABLED="true"` locally via Docker)                     | `wrangler.jsonc` → `env.production.vars`      |
| Secrets         | `apps/backend/.dev.vars`                                                                  | `wrangler secret put NAME --env production`   |
| Web public env  | `apps/web/.env.development`                                                               | `apps/web/.env.production`                    |
| Prisma CLI      | `packages/db/.env` (`DATABASE_URL`, `DIRECT_URL`)                                         | CI / one-off with prod `DIRECT_URL`           |
| Local Docker    | `docker compose up -d`: Postgres (`:5432`), Neon HTTP Proxy (`:4444`), Redis (`:6379`), Upstash HTTP Proxy (`:8079`) | Neon Cloud + Upstash Cloud (prod)             |

Adding a variable: `config/env.ts` schema → `wrangler.jsonc` or `.dev.vars.example` → this file.

**Same-origin topology (recommended):** dev uses the Vite proxy (`/api` → `:8787`). In
production route the backend Worker on `<domain>/api/*` and the web Worker on `<domain>/*`.
Cookies stay first-party, no CORS, no cross-site cookie workarounds.

## Storage model

- **Postgres (Neon):** single source of truth for all relational, catalog, CMS, review, FAQ, and settings data. Better Auth tables: `users`, `sessions`, `accounts`, `verifications`.
- **Redis (Upstash / Docker SRH):** ephemeral L2 response cache (jittered TTL + distributed lock) and distributed sliding-window rate limit counters.
- **R2:** binary media at `{entity}/{id}/{filename}`. `public/assets/` in the web app is only for permanent UI assets (STC logo, icons, favicons, OG banner).

## Invariants

1. **Edge runtime only.** No Node-only/native modules or TCP clients in the backend. HTTP/REST drivers only.
2. **Neon HTTP: no interactive transactions.** Never `$transaction()`; never `include:`/`select` of relations on create/update/upsert/delete. Write standalone → read relations with `findUnique`. If true atomicity is ever required, add a dedicated websocket/Hyperdrive client for that path — do not work around it.
3. **DB access goes through `@repo/db`'s client.** It enforces max 6 concurrent statements per isolate and deterministic retries (no `Math.random()`).
4. **No `process.env` / globals for config in the backend.** Use `c.var.services`.
5. **Secrets never in `wrangler.jsonc` or committed files.**
6. **Handlers do no long-running work.** Enqueue a `TaskMessage`; the consumer does it. Fire-and-forget work uses `c.executionCtx.waitUntil()`, never a dangling promise.
7. **Provider fallbacks.** External services sit behind an interface with a Mock implementation used when credentials are absent.
8. **Caching.** Only public, non-personalized GETs use `cacheResponse({ namespace })`. Every write path calls `cache.invalidate(<namespaces it affects>)`, including cross-entity relations. L1 lives <= 60 s per isolate; L2 uses deterministic TTL jitter + single-flight + Redis distributed lock.
9. **Media read path is strict.** Exact R2 key or 404. No alias guessing, prefix scans or placeholder images. Prefix listing is allowed only when deleting an entity's folder.
10. **Cover vs gallery images stay separate.** Never merge `image` into `galleryImages`; gallery count = `galleryImages.length`, deduped by filename.
11. **DB is the sole source of truth.** Never hardcode admin-managed content, settings defaults, or fallback arrays in the frontend or backend.
12. **Strict determinism.** Zero `Math.random()` or non-deterministic render/API outputs; every `findMany` query specifies deterministic `orderBy` tie-breakers (`id: "asc"`).
13. **Library-first engineering.** Prefer mature, edge/React-19-compatible libraries over custom hand-rolled infrastructure, designing for future growth rather than current small scale.
14. **Type safety.** `strict`, `noUncheckedIndexedAccess`, no `any` (lint error).
