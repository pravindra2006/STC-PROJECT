# UI Context

> **TODO (owner):** brand palette, fonts and visual direction are placeholders.
> Update `apps/web/src/styles/tokens.css` and this file together.

## Styling model

- **Tokens** (`styles/tokens.css`) are the only place raw values live: colors, type scale, spacing, radius, shadow, motion, layout.
- **Components** style themselves with a co-located `Component.module.css` using `var(--token)` only.
- **Global CSS** is limited to `base.css` (reset/element defaults) and `utilities.css` (`.container`, `.visually-hidden`).
- Dark mode via `prefers-color-scheme` overrides in `tokens.css`.
- Class composition with `clsx`.

## Tokens (current placeholders)

| Group        | Tokens                                                                                                    |
| ------------ | --------------------------------------------------------------------------------------------------------- |
| Brand        | `--color-primary`, `--color-primary-hover`, `--color-primary-contrast`, `--color-accent`                  |
| Surface/text | `--color-bg`, `--color-bg-alt`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-border` |
| Status       | `--color-success`, `--color-warning`, `--color-danger`                                                    |
| Type         | `--font-sans`, `--font-heading`, `--font-mono`, `--text-xs … --text-2xl`                                  |
| Space        | `--space-1 … --space-16` (4px scale)                                                                      |
| Shape        | `--radius-sm/md/lg/full`, `--shadow-sm/md`                                                                |
| Motion       | `--ease`, `--duration`                                                                                    |
| Layout       | `--container-max`, `--header-height`                                                                      |

## Component conventions

- `components/ui/<Name>/{Name.tsx, Name.module.css, index.ts}`; props extend the native element's props.
- Buttons: `variant` = `primary | secondary | ghost`, `size` = `sm | md | lg`.
- Missing media (`resolveMediaUrl` returned `""`): render a `var(--color-bg-alt)` placeholder block, never a fake image.
- Icons: inline SVG components (16 / 24 / 40 px). No icon fonts.

## Performance & motion rules

1. Wrap all `:hover` styles in `@media (hover: hover) and (pointer: fine)`.
2. Disable infinite decorative animations under `900px` width.
3. Continuous animations animate `transform`/`opacity` only, with `will-change: transform`.
4. Respect `prefers-reduced-motion` (handled globally in `base.css`).
5. Start entry animations with `IntersectionObserver` when the element enters the viewport.
6. Animation libraries are imported only inside the feature that uses them (lazy), never globally.

## Accessibility

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page.
- Visible `:focus-visible` outline (global). Interactive elements are real `<button>`/`<a>`.
- Status/loading regions use `role="status"`.
