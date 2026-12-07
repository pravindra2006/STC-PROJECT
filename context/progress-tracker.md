# Progress Tracker

## Current phase

**Phase 0 — Scaffold** ✅ (2026-12-07)

## Done

- Turborepo + Bun 1.4.5 (pinned in `mise.toml`) monorepo: `apps/backend`, `apps/web`, `packages/{shared,db,typescript-config,eslint-config}`.
- Backend: Hono Worker with typed env validation, per-isolate service container, error envelope,
  CORS, secure headers, request id, auth guards, response cache middleware, two-tier cache,
  typed queue producer/consumer, cron registry, email provider (Resend + Mock), Sentry.
  Routes: `/api/health`, `/api/health/ready`, `/api/auth/*`, `/api/users/me`, `/api/media/:entity/:id/:filename`.
- DB: Prisma 7 + Neon HTTP adapter, concurrency limiter + safe retry extension, Better Auth models, seed stub.
- Web: Vite 8 + React 19 + React Router 7 (lazy routes), TanStack Query, Zustand, Better Auth client,
  typed API client, CSS Modules + tokens, layout, Home (live API status), 404, route error boundary.
- `bun run verify` green. `wrangler dev` smoke-tested (health, 401/404 envelopes, CORS, media 404).

## Next

- [ ] Fill in `context/project-overview.md` (product definition) and `context/ui-context.md` (brand).
- [ ] Create Neon project; fill `packages/db/.env` + `apps/backend/.dev.vars`; run first migration (`bun run db:migrate --name init`).
- [ ] Create Cloudflare resources: R2 buckets `stc-media-dev`/`stc-media`, queues `stc-tasks-dev`/`stc-tasks`.
- [ ] Auth UI: login / sign-up / verify-email / reset-password pages.
- [ ] `git init` + first commit; CI running `bun run verify`.

## Open questions

- Product scope and domain entities for STC.
- Production domain (replace `example.com` in `apps/backend/wrangler.jsonc`).
- Google OAuth needed at launch?
