# Open Items / Follow-ups

Purpose: keep a short list of outstanding tasks and risks to re-check before final delivery.

## Data and Assets
- Verify whether the files in `public/uploads/*.png` are actually AVIF; if any browser fails to render them, convert to real PNG or update the JSON URLs to `.avif`.
- Decide if `public/api-data/response.json` is the single source of truth or keep the repo-root `api-data/response.json` in sync.
- The 360 badge threshold (`>= 26` frames) is a heuristic to match `home.png`; revisit if requirements or data change.

## Home View
- Re-check the "VARIANTEN VERGLEICHEN" chevron alignment after manual tweaks.
- Confirm slider arrows hide only when all cards fit, and show when overflow exists on each breakpoint.
- Confirm behavior when the API provides no image (current behavior: image is not rendered).

## Compare Page (B)
- Build the compare page layout to match `compare.png`.
- Render categories and rows from `compare_categories` and `compare_equipments` (use `isBinary`/`isBinaryValue` vs `value`).
- Ensure card click navigates to `/checkout/:id`.

## Checkout Page (C)
- Implement the checkout UI per `checkout.png`.
- Add base validation; "Weiter" should only `console.log` the form data.
- Steps 2 and 3 remain intentionally unimplemented.

## Quality and Tooling
- If ESLint still flags type-only imports for `AfterViewInit`, switch to `import type`.
- Decide whether to fully use `NgOptimizedImage` (ngSrc + width/height for main images) or remove it.
- Add Vitest coverage for key mappers/services/components (minimal smoke tests).
