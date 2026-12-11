# AI Workflow Rules

## Approach

1. **Context first.** Read `CLAUDE.md` and the `context/` files before changing anything.
2. **One task unit at a time.** Don't mix unrelated boundaries (e.g. API route + unrelated UI refactor) in one change.
3. **Blast radius.** Before changing a function/schema/component, find all usages (`grep`) and update them together.
4. **Contracts first.** New endpoint = shared Zod schema → backend route/service → web query hook → UI.
5. **Root causes.** No workaround wrappers, swallowed errors or fake data.
6. **Ask, don't invent.** Product behavior not described in `project-overview.md` → ask the user.
7. **Enumerate and implement all UI & validation states.** Before building any UI component, interactive form, or async view, explicitly list every possible state in your plan and implement all of them (visual shimmer skeletons for loading—never plain `"Loading..."` text—plus empty, populated, valid, invalid/validation-error, warning/near-limit, submitting, rate-limit/retry, normal vs. exaggerated success and failure states). See `context/ui-context.md` → **Mandatory UI & Validation States**.

## Secrets & config

- Never write real secrets into committed files. Ask the user to put them in `.dev.vars` / `.env.*` or `wrangler secret put`.
- When adding a variable, update in the same change: `config/env.ts`, `wrangler.jsonc` or `.dev.vars.example`, web `.env.example` (if public), and `context/architecture.md`.

## Do not

- Introduce `any`, `process.env` reads in backend code, Prisma transactions, or `include:` on writes.
- Add Node-only/native dependencies to the backend.
- Add a second HTTP/fetch cache in the web app (TanStack Query owns that).
- Hardcode admin-managed content or fabricate media filenames.

## Definition of done

1. `bun run verify` passes (types, lint with zero warnings, build).
2. No invariant in `context/architecture.md` is violated.
3. Docs updated if architecture/standards changed.
4. `context/progress-tracker.md` updated.
