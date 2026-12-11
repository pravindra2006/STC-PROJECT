# STC — Agent Guide

Read these before implementing anything or making an architectural decision:

1. `context/project-overview.md` — product, goals, scope
2. `context/architecture.md` — stack, boundaries, data/storage model, **invariants**
3. `context/code-standards.md` — implementation rules and folder conventions
4. `context/ui-context.md` — design tokens, styling and component conventions
5. `context/ai-workflow-rules.md` — how to scope, deliver and verify work
6. `context/progress-tracker.md` — current phase, done, next, open questions

Update `context/progress-tracker.md` after each meaningful change. If a change
alters architecture, scope or standards, update the relevant context file first.

## Commands (run from repo root; Bun is pinned in `mise.toml`)

| Task                            | Command                                         |
| ------------------------------- | ----------------------------------------------- |
| Install                         | `bun install` (also runs `prisma generate`)     |
| Local infra (Postgres + Redis)  | `docker compose up -d`                          |
| Dev (web :3000 + API :8787)     | `bun run dev`                                   |
| Verify (required before "done") | `bun run verify` → check-types + lint + build   |
| DB migration                    | `bun run db:migrate` (needs `packages/db/.env`) |
| DB seed                         | `bun run db:seed`                               |
| Deploy                          | `bun run deploy:dev` / `bun run deploy:prod`    |

## Critical invariants (summary — full list in `context/architecture.md`)

1. **Neon HTTP = no transactions.** Never `$transaction()`. Never `include:` on
   create/update/upsert/delete. Write standalone, then read relations separately.
2. **No `process.env` in the backend.** Config comes from `c.var.services.config`
   (validated by `apps/backend/src/config/env.ts`). Queue/cron use `getServices(env)`.
3. **No secrets in `wrangler.jsonc`.** Secrets: `.dev.vars` locally, `wrangler secret put` remotely.
4. **No long work in request handlers.** Enqueue a typed `TaskMessage` instead.
5. **No `any`.** Use `unknown` + Zod at boundaries. Lint enforces this.
6. **Contracts live in `@repo/shared`.** Request/response Zod schemas and shared pure utilities live here.
7. **Server state = TanStack Query; UI state = Zustand.** Don't hand-roll fetch caches.
8. **Media is strict.** R2 key `{entity}/{id}/{filename}` 1:1; missing → 404; no fallbacks;
   empty filename → `resolveMediaUrl()` returns `""`.
9. **DB is the sole source of truth.** Never hardcode admin-managed copy, catalog arrays, settings,
   or fallback brand strings in the frontend or backend (`DEFAULT_*` data arrays are forbidden).
10. **Strict determinism.** Zero `Math.random()` or non-deterministic runtime/UI behavior; every
    list query uses deterministic `orderBy` tie-breakers; cache TTL jitter uses deterministic per-key hashing.
11. **STC brand identity.** All branding, logos, favicons, OpenGraph metadata, copy, tokens, and
    seed data refer to **STC** (never legacy `sadhna.co` references).
12. **Adopt proven libraries for scale.** Never hand-roll infrastructure (rate limiting, dialogs/focus
    traps, intersection observation, compression, client image optimization) when a better edge/React-19-compatible
    library exists — design for future growth, not minimal short-term scope.
13. **Modular once, reused everywhere.** Never duplicate logic, components, or CSS modules across
    features; extract shared modules/styles and remove dead code promptly.
14. **Resilient caching, lazy loading & compaction.** Redis cache (local Docker + prod Upstash) must use
    deterministic TTL jitter (avalanche protection) + single-flight & Redis `SET NX EX` lock (stampede protection).
    Heavy below-the-fold data/sections load progressively on scroll (viewport + buffer) with load priority,
    request compaction, and response/asset compression.
15. **UI states & input validation are mandatory.** Before implementing any UI section or form, enumerate
    all possible states (visual shimmer skeletons for loading—no plain text loading stubs—plus empty, populated,
    warning, valid/invalid validation, near/exceeded limits, file upload states, rate-limit, normal vs.
    exaggerated success/failure) per `context/ui-context.md` and implement all of them.
