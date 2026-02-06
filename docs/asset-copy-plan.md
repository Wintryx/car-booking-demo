# Asset Copy Plan

Purpose: define how repo-root assets are copied into the app for build/SSR.

## Source (repo root)
- `api-data/`
- `images/` (reference PNGs)

## Destination (app root)
- `arne-winter-testflight/public/api-data/`
- `arne-winter-testflight/public/uploads/`

## Rationale
- Keep all build inputs inside the app root.
- Avoid `angular.json` assets globs pointing outside the app.
- SSR/build remain stable and portable.

## Status
- Decision: use Option A (copy into `public/`).
- Images now live in `public/uploads/` (logo + 360 badge + vehicle images).

## Implementation options
1) Manual copy in Explorer/CLI.
2) Scripted copy via a small PowerShell script (optional).
