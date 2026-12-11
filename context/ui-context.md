# UI Context

Brand palette, typography, tokens, and component conventions aligned with `apps/web/src/styles/tokens.css`.

## Styling model

- **Tokens** (`styles/tokens.css`) hold all raw palette colors, font families, type scale, spacing, radii, shadows, motion curves, and container widths.
- **Fonts** (`styles/fonts.css`) self-host local `@font-face` declarations from `/assets/fonts/*` with `font-display: swap`.
- **Components** style themselves with a co-located `Component.module.css` consuming `var(--token)` values.
- **Global CSS** is limited to `fonts.css`, `tokens.css`, `base.css` (reset/element defaults), and `utilities.css` (`.container`, `.visually-hidden`).
- Class composition with `clsx`.

## Brand tokens

| Group           | Tokens                                                                                                                                                                                                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Brand & Accents | `--color-primary` (`#9a6212`), `--color-primary-hover` (`#754807`), `--color-accent` (`#d8b48c`), `--color-gold` (`#c9a35a`), `--color-gold-light` (`#ecd49b`), `--color-gold-dark` (`#9c7a3c`), `--color-amber-cta` (`#6c4933`)                                                                                         |
| Dark Surfaces   | `--surface-dark` (`#17110d`), `--surface-deep` (`#100b08`), `--surface-raised` (`#241a14`), `--surface-black` (`#0d0907`), `--surface-ribbon` (`#2a1d15`), `--surface-espresso` (`#24160d`), `--surface-espresso-deep` (`#180e07`)                                                                                       |
| Cream Surfaces  | `--surface-cream` (`#fdf5ea`), `--surface-parchment` (`#fafaf2`), `--surface-beige` (`#f1dfc1`), `--surface-tile` (`#f4f0e6`), `--surface-card` (`#ffffff`)                                                                                                                                                              |
| Text & Lines    | `--ink-light` (`#f5ebdd`), `--ink-light-muted` (`#c4b19e`), `--ink-warm` (`#f4ead8`), `--ink-warm-2` (`#d9c8aa`), `--ink-warm-3` (`#ab9675`), `--ink-cream` (`#2b1a12`), `--ink-cream-muted` (`#6b5646`), `--line-dark` (`#3a2c22`), `--frame-dark` (`#4a3829`), `--line-cream` (`#e7d9c6`), `--line-header` (`#ead9b5`) |
| Collections     | `--collections-ink` (`#121212`), `--collections-ink-muted` (`rgba(18, 18, 18, 0.75)`), `--collections-card-bg` (`#fff7ed`), `--collections-card-border` (`rgba(0, 0, 0, 0.12)`), `--collections-card-shadow` (`0 3px 10px rgba(0, 0, 0, 0.08)`), `--collections-tile-gray` (`#f3f3f3`), `--collections-icon` (`#9c733f`), `--collections-footer-box` (`rgba(224, 167, 92, 0.78)`), `--collections-wholesale-bg` (`#ff6a00`) |
| Typography      | `--font-display` (`Maharlika`), `--font-serif` (`SgcPrata` / `Prata`), `--font-sans` (`SgcLato` / `Lato`), `--font-collections-heading` (`Assistant`), `--font-ui` (`Mukta` / `SgcMuktaHi`), `--font-italic` (`Cormorant Garamond`), `--font-script` (`Sahitya`), `--font-mark` (`Marcellus`)                                                                        |
| Space & Layout  | `--space-1 … --space-16`, `--container-max` (`1280px`), `--storefront-max` (`1320px`), `--header-height` (`64px`), `--storefront-pad` (`60px`, `40px` at `990px–1366px`)                                                                                                                                                 |
| Motion          | `--ease` (`cubic-bezier(0.2, 0.7, 0.2, 1)`), `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`), `--duration` (`240ms`)                                                                                                                                                                                                  |

## Component conventions

- `components/ui/<Name>/{Name.tsx, Name.module.css, index.ts}`; props extend the native element's props.
- Buttons: `variant` = `primary | secondary | ghost`, `size` = `sm | md | lg`.
- Missing media (`resolveMediaUrl` returned `""`): render a `var(--color-bg-alt)` placeholder block, never a fake image.
- Icons: inline SVG components (16 / 24 / 40 px). No icon fonts.

## Performance & motion rules

1. Wrap all `:hover` styles in `@media (hover: hover) and (pointer: fine)` so touch devices avoid sticky hover states.
2. Animate `transform` and `opacity` only on continuous or transition animations; avoid animating `box-shadow` or layout properties.
3. Pause decorative marquee animations automatically when scrolled offscreen via `IntersectionObserver`, and disable infinite animations when `prefers-reduced-motion: reduce` is active.
4. Keep `will-change` scoped to actively animating/dragging layers rather than permanent cards to conserve GPU VRAM.
5. Apply `content-visibility: auto` with `contain-intrinsic-size` on below-the-fold sections and `loading="lazy"` + `decoding="async"` on below-the-fold images; keep `fetchPriority="high"` and `loading="eager"` only on the hero media.
6. Keep heavy overlays (mega-menu backdrops, mobile drawer, search dialog, cart drawer) unmounted or hidden without active `backdrop-filter` layers when closed.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page.
- Visible `:focus-visible` outline (`2px solid` gold/brand accent). Interactive elements are real `<button>`/`<a>`.
- Status/loading regions use `role="status"` or `aria-live="polite"`.

## Mandatory UI & Validation States

Before implementing any new UI section, async view, or user input form, **enumerate all applicable states first** and implement visual representations for every one of them:

1. **No raw text loading/error stubs.** Async views must render structural CSS shimmer skeletons (`aria-busy="true"`, honoring `prefers-reduced-motion: reduce`) matching the section layout—never bare `"Loading..."` strings.
2. **State prominence hierarchy (Normal vs. Exaggerated).**
   - *Normal / restrained states*: pristine inputs, focus rings, character counters in safe range, valid check indicators, neutral inline helper hints.
   - *Exaggerated / high-salience states*: blocking validation errors, exceeded character/file limits, submission/network failures (with retry button), warning thresholds (`>= 85%` character cap, rate limits), empty-state recovery cards, and celebratory confirmation cards after successful submissions.
3. **Complete UI state checklist (verify every item that applies):**
   - **Data / Async**: `loading` (visual skeleton), `refetching`, `empty` (with recovery CTA), `populated`, `partial` / `warning`, `error` / `failure` (styled alert with Retry button).
   - **Inputs & Validation** (enforced symmetrically with shared Zod schemas in `@repo/shared` + client feedback): `pristine`, `focused`, `valid`, `invalid` (inline message + field highlight), `character-limit` (`normal` / `near-limit` warning / `exceeded` blocking error), `file-attachment` (`idle`, `dragging`, `uploading`, `preview`, `invalid-type-or-size`, `upload-failed`, `removed`), `submitting` (locked controls + spinner), `rate-limited` (warning with retry cooldown), `success` (exaggerated confirmation), `failure` (exaggerated retry banner preserving user input).
