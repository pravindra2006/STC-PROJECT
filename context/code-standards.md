# Code Standards

## General

- TypeScript strict everywhere; **no `any`** — `unknown` + Zod at untyped boundaries.
- Small, single-purpose modules. Prefer named exports (pages are the exception: default export for lazy routes).
- Fix root causes. No silent `catch {}`, no dummy data to hide failures.
- **Zero duplication (logic & styles) & dead-code hygiene:** implement shared logic, helpers, hooks, UI blocks, and styles once and reuse them everywhere. Remove unused files, styles, and exports immediately.
- **Library-First Principle ("Build vs. Adopt for Future Scale"):**
  - Before writing custom infrastructure (e.g., cache locking, rate limiting, accessible dialogs/focus traps, scroll intersection observers, HTTP compression, client image compression, query caching, validation), evaluate proven, actively maintained libraries compatible with Cloudflare Workers (`workerd`) or React 19 + Vite.
  - **Never** skip a proven library just because the current dataset or traffic looks small — design every subsystem assuming the project will scale cleanly.
  - Current adopted solutions: `@upstash/redis`, `@upstash/ratelimit`, `hono/etag` (paired with Cloudflare Workers native runtime HTTP compression), `@tanstack/react-query`, `zustand`, `zod`, `@radix-ui/react-dialog`, `react-intersection-observer`, `browser-image-compression`, `vite-plugin-compression2`.
- **Strict Determinism:**
  - Never use `Math.random()` in application, retry, cache, or UI code.
  - Every `findMany` DB query must include a deterministic tie-breaker in `orderBy` (e.g., `[{ sortOrder: "asc" }, { id: "asc" }]`).
  - Cache avalanche prevention uses deterministic hash-based TTL jitter (`baseTtl + fnv1a(key) % jitterSpan`) rather than non-deterministic randomness.
  - Shared formatters (`formatInr`, `formatDate`, `formatDateTime`, `getDeliveryEstimate`) live in `@repo/shared` and accept explicit deterministic inputs/timezones (`APP_TIMEZONE`, `APP_LOCALE`).
- **STC Brand Consistency:** All copy, logos, favicons, OpenGraph metadata, CSS keyframes/tokens, and seed scripts refer to **STC** (never legacy `sadhna.co`).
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
- Public list/detail GETs use `cacheResponse({ namespace })` (with deterministic jitter + single-flight + Redis stampede lock); matching writes must `cache.invalidate(...)` using shared namespace groups (`src/lib/cache-namespaces.ts`).
- Rate limiting uses the shared `c.var.services.rateLimiter` (`@upstash/ratelimit` when Redis L2 is active, deterministic fallback when disabled) — never duplicate per-route `Map` buckets.
- File uploads share `src/lib/upload.ts` (sanitized filename + MIME/size/extension validation + SVG sanitization).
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
- Always provide deterministic tie-breakers (`{ id: "asc" }`) on `findMany` queries.
- Schema change: edit `packages/db/prisma/schema.prisma` → `bun run db:migrate` → commit migration.

## Web (`apps/web`)

### Layout

```
src/app/            App root, router, providers
src/layouts/        Route layouts
src/pages/<page>/   Route components (thin: compose features)
src/features/<f>/   api.ts (query keys, queryOptions, hooks), components/, hooks/, index.ts (public surface)
src/features/products/ Unified /products catalog view, category filter bar, product cards, cart offer evaluator usage
src/features/catalog/ Shared catalog reviews gallery, buyer reviews summary, FAQ accordion, marquee ribbon
src/components/ui/  Generic design-system components (ModalDialog, StateFeedback) — no data fetching
src/components/*    Shared non-UI-kit components (feedback, seo, icons, ViewportLazy)
src/hooks/          Shared React hooks (useMediaQuery, useScrolledPast, etc.)
src/lib/            api client + request compactor, auth client, env, query client, media helpers, image compression
src/stores/         Zustand stores (UI/client state only)
src/styles/         tokens.css, base.css, utilities.css, primitives.css
```

Import other features only through their `index.ts`.

### Data fetching, Lazy Loading & Compaction

- All HTTP goes through `api` / `apiFetch` (`@/lib/api`) — it unwraps the envelope and throws `ApiError`.
- Server data via TanStack Query: per-feature `xxxKeys` + `queryOptions` + hook. Pass a Zod `schema` for anything rendered.
- **No static/hardcoded data:** never render fallback arrays or static brand/copy defaults when DB records are absent — render loading skeletons, empty recovery states, or error retry states.
- **Scroll-driven Viewport + Buffer Lazy Loading:**
  - Load critical above-the-fold content first (`Priority 1`).
  - Defer below-the-fold sections and long directories behind `<ViewportLazy>` (`react-intersection-observer` with `rootMargin: "450px 0px"`–`"500px 0px"`) + `React.lazy` chunks + `useInfiniteQuery` / deferred section queries.
  - Compact simultaneous below-the-fold section triggers via the client micro-batcher (`@/lib/api/section-batcher.ts`).
- Mutations invalidate the relevant query keys in `onSuccess`.
- Admin screens send `headers: { "X-No-Cache": "1" }` to bypass the API response cache and reuse shared CRUD hook factories in `features/admin/api.ts`.
- Image uploads (admin & public reviews) compress client-side via `browser-image-compression` before sending `FormData`.
- User-facing error text: `toUserMessage(err)`.

### React & SEO rules

- Effect/memo deps are primitives (`user?.id`), never object references.
- **Never call `setState` synchronously during render** — derive values via `useMemo` or synchronize state in event handlers / effects cleanly.
- Context values are memoized (`useMemo`/`useCallback`). Prefer Zustand over new contexts for global UI state.
- Async work in `useEffect` (rare — prefer Query) must guard against unmount.
- Route-level code splitting via `lazy` in `app/router.tsx`. Heavy below-the-fold widgets & dialogs: `React.lazy`.
- Accessible overlays/modals use `<ModalDialog>` (`@radix-ui/react-dialog`) rather than duplicating Escape/backdrop/scroll-lock code.
- **SEO & Metadata:** every public page uses `<Seo title description ogImage canonicalPath />` (React 19 native head hoisting — emits `<title>`, `<meta name="description">`, canonical `<link>`, OpenGraph `og:*`, Twitter Card `twitter:*`, and optional JSON-LD). Root `index.html` provides STC favicon, apple-touch-icon, `site.webmanifest`, and default OG tags.

## Verification

`bun run verify` must pass (check-types, lint with zero warnings, build) before a task is done.
