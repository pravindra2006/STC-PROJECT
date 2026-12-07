# Code Standards

## General

- TypeScript strict everywhere; **no `any`** — `unknown` + Zod at untyped boundaries.
- Small, single-purpose modules. Prefer named exports (pages are the exception: default export for lazy routes).
- Fix root causes. No silent `catch {}`, no dummy data to hide failures.
- Dates shown to users: `formatDate` / `formatDateTime` from `@repo/shared` (timezone = `APP_TIMEZONE`).
- Imports within an app use the `@/` alias. Cross-package imports use the package name (`@repo/shared`).

## Backend (`apps/backend`)

### Feature-module layout

```
src/modules/<feature>/
  <feature>.routes.ts    Hono router: wiring only (validate → guard → service → ok())
  <feature>.service.ts   business logic; takes Services (or parts of it) as arguments
  <feature>.repo.ts      (optional) Prisma queries when they grow
```

Register the router in `src/routes.ts` (one line). Request/response schemas go in
`packages/shared/src/schemas/<feature>.ts` so the web app reuses them.

### Rules

- Routers: `new Hono<AppEnv>()`. Read deps from `c.var.services`; never import singletons.
- Validate every input with `validate("json" | "query" | "param", schema)`; read with `c.req.valid(...)`.
- Respond with `ok(c, data, status?)`. Fail by throwing `AppError` subclasses (`NotFoundError`, `ForbiddenError`, …).
- Protect routes with `requireAuth` / `requireRole("ADMIN")`.
- Public list/detail GETs may use `cacheResponse({ namespace })`; matching writes must `cache.invalidate(namespace)`.
- Side effects that can be slow (email, webhooks, third-party calls) → `services.tasks.enqueue({...})`.
  New task: add a variant to `queue/messages.ts` + a handler in `queue/handlers.ts` (compiler enforces both).
- New cron: add the expression to `cron/scheduled.ts` **and** every env's `triggers.crons` in `wrangler.jsonc`.
- New external integration: `providers/<name>/{types.ts, <real>.provider.ts, mock.provider.ts, index.ts}`; choose impl from config; add to `Services`.
- Logging: `services.logger` (structured JSON). Include `requestId` when available. Never log secrets/tokens.

### Prisma (Neon HTTP)

```ts
// ✅
const order = await db.order.create({ data });
const full = await db.order.findUnique({ where: { id: order.id }, include: { items: true } });

// ❌ implicit transaction → fails in HTTP mode
await db.order.create({ data, include: { items: true } });
await db.$transaction([...]);
```

- Don't add `_count` when the relation array is already included.
- Unpaginated list → skip `count()`.
- Schema change: edit `packages/db/prisma/schema.prisma` → `bun run db:migrate` → commit migration.

## Web (`apps/web`)

### Layout

```
src/app/            App root, router, providers
src/layouts/        Route layouts
src/pages/<page>/   Route components (thin: compose features)
src/features/<f>/   api.ts (query keys, queryOptions, hooks), components/, hooks/, index.ts (public surface)
src/components/ui/  Generic design-system components (Button, …) — no data fetching
src/components/*    Shared non-UI-kit components (feedback, seo)
src/lib/            api client, auth client, env, query client, media helpers
src/stores/         Zustand stores (UI/client state only)
src/styles/         tokens.css, base.css, utilities.css
```

Import other features only through their `index.ts`.

### Data fetching

- All HTTP goes through `api` / `apiFetch` (`@/lib/api`) — it unwraps the envelope and throws `ApiError`.
- Server data via TanStack Query: per-feature `xxxKeys` + `queryOptions` + hook. Pass a Zod `schema` for anything rendered.
- Mutations invalidate the relevant query keys in `onSuccess`.
- Admin screens send `headers: { "X-No-Cache": "1" }` to bypass the API response cache.
- User-facing error text: `toUserMessage(err)`.

### React rules

- Effect/memo deps are primitives (`user?.id`), never object references.
- Context values are memoized (`useMemo`/`useCallback`). Prefer Zustand over new contexts for global UI state.
- Async work in `useEffect` (rare — prefer Query) must guard against unmount.
- Route-level code splitting via `lazy` in `app/router.tsx`. Heavy below-the-fold widgets: `React.lazy`.
- SEO: `<Seo title description />` (React 19 native head hoisting — no helmet).

## Verification

`bun run verify` must pass (check-types, lint with zero warnings, build) before a task is done.
