# AI Workflow Rules

## Approach

1. **Context first.** Read `CLAUDE.md` and the `context/` files before changing anything.
2. **Analyze first, then implement.** Before editing a domain (cache, routing, UI feature, schema), read the relevant files, check existing reusable modules/libraries, and design the cleanest unified architecture.
3. **One task unit at a time.** Don't mix unrelated boundaries in one unorganized change; execute each concern cleanly from analysis through verification.
4. **Library-first evaluation (design for scale).** Before writing custom logic for cross-cutting concerns (distributed locks, rate limiting, accessible dialogs/focus traps, intersection observation, compression, client image compression), check if a mature edge/React-19-compatible library exists and adopt it instead of hand-rolling. Assume the project will grow significantly.
5. **Single-implementation modularity (logic & styles).** Search (`rg`) for existing helpers, hooks, shared components, and CSS modules before creating new ones. Consolidate any repeated patterns into shared modules and remove dead code immediately.
6. **Blast radius.** Before changing a function/schema/component, find all usages (`rg`) and update them together.
7. **Contracts first.** New endpoint = shared Zod schema → backend route/service → web query hook → UI.
8. **Root causes & Strict Determinism.** No workaround wrappers, swallowed errors, `Math.random()`, non-deterministic sorting, or fake fallback data.
9. **DB is the sole source of truth.** Never hardcode admin-managed copy, settings, or catalog fallbacks in frontend or backend code; always load from DB and handle loading/empty/error states cleanly.
10. **STC brand consistency.** All new or updated copy, metadata, assets, tokens, and seed records must use **STC** (never legacy `sadhna.co`).
11. **Ask, don't invent.** Product behavior not described in `project-overview.md` → ask the user.
12. **Enumerate and implement all UI & validation states.** Before building any UI component, interactive form, or async view, explicitly list every possible state in your plan and implement all of them (visual shimmer skeletons for loading—never plain `"Loading..."` text—plus empty, populated, valid, invalid/validation-error, warning/near-limit, submitting, rate-limit/retry, normal vs. exaggerated success and failure states). See `context/ui-context.md` → **Mandatory UI & Validation States**.

## Secrets & config

- Never write real secrets into committed files. Ask the user to put them in `.dev.vars` / `.env.*` or `wrangler secret put`.
- When adding a variable, update in the same change: `config/env.ts`, `wrangler.jsonc` or `.dev.vars.example`, web `.env.example` (if public), and `context/architecture.md`.

## Do not

- Introduce `any`, `Math.random()`, `process.env` reads in backend code, Prisma transactions, or `include:` on writes.
- Add Node-only/native dependencies to the backend.
- Add a second HTTP/fetch cache in the web app (TanStack Query owns that).
- Hardcode admin-managed content, static settings fallbacks, or fabricate media filenames.
- Load below-the-fold sections or paginated grids eagerly when viewport+buffer lazy loading applies.
- Leave unused components, styles, or files behind after refactoring.

## Definition of done

1. `bun run verify` passes (types, lint with zero warnings, build).
2. No invariant in `context/architecture.md` is violated.
3. Local Docker services (`postgres`, `neon-proxy`, `redis`, `redis-http`) and seeded DB / endpoints verified when touched.
4. Docs updated if architecture/standards changed.
5. `context/progress-tracker.md` updated.
