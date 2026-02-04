# Tailwind Usage Notes (from local node_modules scan)

This document summarizes what is available in the installed Tailwind packages and how we use them in this repo.

## Installed Versions
- `tailwindcss` 4.1.18 (see `node_modules/tailwindcss/package.json`)
- `@tailwindcss/postcss` 4.1.18 (see `node_modules/@tailwindcss/postcss/package.json`)

## Current Integration (repo)
- `arne-winter-testflight/src/styles.css` imports Tailwind via:
  - `@import "tailwindcss";`
  - This uses the `tailwindcss` package export `index.css`.
- PostCSS config:
  - `arne-winter-testflight/postcss.config.mjs` registers `@tailwindcss/postcss`.

## Tailwind Package Exports (local package)
From `tailwindcss/package.json`, the following CSS entry points exist:
- `index.css` (default, used via `@import "tailwindcss";`)
- `preflight.css`
- `theme.css`
- `utilities.css`

We keep the default `index.css` import unless we have a specific reason to split these.

## PostCSS Plugin Options (from @tailwindcss/postcss README)
`@tailwindcss/postcss` supports options:
- `base`: change the directory where the plugin searches for source files
- `optimize`: control Lightning CSS optimization/minification
  - `optimize: false` (disable)
  - `optimize: { minify: false }` (keep optimization but disable minify)
- `transformAssetUrls`: enable/disable `url(...)` rewriting (enabled by default)

We are not using custom options yet; defaults apply.

## Responsive Layout (Tailwind v4)
- Responsive variants are applied by prefixing any utility with a breakpoint (e.g. `md:w-32`).
- Default breakpoints are mobile-first and defined by min-widths:
  - `sm` 40rem (640px)
  - `md` 48rem (768px)
  - `lg` 64rem (1024px)
  - `xl` 80rem (1280px)
  - `2xl` 96rem (1536px)
- Unprefixed utilities apply to all sizes; prefixed utilities apply at the breakpoint and up. Build mobile first, then override at larger breakpoints.
- `max-*` variants can be used for range targeting (e.g. `max-md:flex`).
- Ensure the viewport meta tag exists in `index.html` so responsive behavior works as expected.

## Usage Guidelines (project-specific)
- Use utility classes directly in templates (preferred).
- Avoid inline styles (rule in this repo).
- For reusable styles, prefer component CSS files; add global styles only when needed.
- If dynamic classes are needed, keep full class names in code (avoid string concatenation that hides class names from the build).
- CSS layering (`@layer`) is optional and only used when global style organization becomes necessary.

## When classes don't apply
Checklist:
1) `@import "tailwindcss";` still present in `src/styles.css`
2) `postcss.config.mjs` exists and uses `@tailwindcss/postcss`
3) Dev server restarted after config changes
