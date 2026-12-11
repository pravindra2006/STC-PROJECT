# STC

Edge-first full-stack monorepo: **Hono on Cloudflare Workers** + **Vite/React 19 SPA**,
**Neon Postgres via Prisma**, **Better Auth**, **Upstash Redis**, **R2**, **Queues**, **Cron**.

> Working with an AI agent? Start at [`CLAUDE.md`](./CLAUDE.md) and [`context/`](./context).

## Layout

```
apps/
  backend/          Hono API Worker (src/modules/<feature>, queue/, cron/, providers/)
  web/              React SPA (src/features/<feature>, pages/, components/, lib/)
packages/
  shared/           Zod contracts, API envelope types, constants, utils (web + API)
  db/               Prisma schema, migrations, seed, Neon client factory (API only)
  typescript-config/  eslint-config/
context/            Architecture, standards, UI, workflow docs + progress tracker
```

## Prerequisites

- [mise](https://mise.jdx.dev) (installs the pinned Bun from `mise.toml`) — or Bun 1.4.5 directly
- Docker & Docker Compose (local Postgres + Neon HTTP proxy + Redis + Upstash HTTP bridge) or Neon + Upstash, plus a Cloudflare account

## Setup

```bash
bun install                                         # deps + prisma generate
docker compose up -d                                # local Postgres (:5432), Neon proxy (:4444), Redis (:6379), Redis HTTP (:8079)
cp packages/db/.env.example      packages/db/.env           # Prisma CLI URLs
cp apps/backend/.dev.vars.example apps/backend/.dev.vars    # Worker secrets
cp apps/web/.env.example         apps/web/.env.development  # public web env
bun run db:migrate -- --name init                   # create tables
bun run db:seed                                     # seed initial storefront catalog
bun run dev                                         # web :3000, API :8787 (proxied at /api)
```

Open http://localhost:3000 — the home page shows live API/DB status.

## Scripts

| Command                              | What                                                           |
| ------------------------------------ | -------------------------------------------------------------- |
| `bun run dev`                        | Run web + API                                                  |
| `bun run verify`                     | Type-check, lint (0 warnings), build — run before every commit |
| `bun run db:migrate` / `db:studio`   | Prisma migrate / studio                                        |
| `bun run deploy:dev` / `deploy:prod` | Deploy both Workers                                            |

## Deploy (first time)

```bash
cd apps/backend
bunx wrangler r2 bucket create stc-media-dev && bunx wrangler r2 bucket create stc-media
bunx wrangler queues create stc-tasks-dev   && bunx wrangler queues create stc-tasks
bunx wrangler secret put DATABASE_URL --env production   # repeat for each secret in .dev.vars.example
```

Then replace `example.com` in `apps/backend/wrangler.jsonc` and route the API Worker on
`<domain>/api/*` and the web Worker on `<domain>/*` (same origin, first-party cookies).
