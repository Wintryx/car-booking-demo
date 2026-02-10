# API Plan (Mocked Backend + Performance)

Purpose: define how the app consumes data from `response.json` while respecting the readme.md requirements
and performance best practices. No implementation details, just the plan.

## Goals
- Use the provided mock data (`api-data/response.json`) as the single source of truth.
- Expose a clean, OpenAPI-style contract to the Angular app.
- Simulate a real backend via `HttpInterceptor` for `/api/*` routes.
- SSR-friendly and fast: avoid double requests, cache in memory, and allow TransferState.
- Detailed error states in the UI (loading, error, empty).

## Data Source
- File: `public/api-data/response.json` (copied from repo root).
- Payload size is small (~361 KB) and contains 4 vehicles, so a single fetch is acceptable.
- Still follow best practices: load once, cache, and reuse.

## OpenAPI-Style Endpoints
Two endpoints are clearer, reduce payload in Checkout, and map better to OpenAPI.

```
GET /api/vehicles
Response: { success: true, data: Vehicle[] }

GET /api/vehicles/{id}
Response: { success: true, data: Vehicle }
Errors: 404 if not found
```

Optional: allow `GET /api/vehicles?id=2` as a query-based alias (not required).

## Mock Strategy (HttpInterceptor)
- Intercept `/api/*` requests.
- Load the JSON once (cache it in memory).
- Return a simulated HTTP response with a small artificial delay (fixed 300 ms).
- Provide realistic error paths:
  - 404 for unknown vehicle id
- 500 for forced error testing via query flag (e.g., `?forceError=1`)

## SSR + TransferState
- SSR is required by the readme.
- Use TransferState to avoid a duplicate fetch on the client:
  - Server fetches `/api/vehicles`, stores data in TransferState.
  - Client checks TransferState first; if present, use it and skip HTTP.
- Hydration is enabled on the client (with event replay).
- Pros: fewer requests, faster hydration, professional standard.
- Cons: slightly larger HTML payload (acceptable here).

## Performance Notes
- The JSON is not large, but repeated parsing should be avoided.
- Cache the parsed data in the repository layer (`shareReplay(1)` or simple in-memory cache).
- Only derive compare matrices once per view model, not on every change detection.

## Error and Loading States
UI should cover:
- Loading: skeleton/placeholder (minimal).
- Empty: clear message if no vehicles.
- Error: descriptive message + retry action.

## Type Safety
- TypeScript types only (no runtime schema validation).
- Map API types to domain types in a dedicated mapper (infrastructure layer).

## Non-Goals
- No Hono server (per user decision).
- No runtime validation (zod, io-ts) unless requested later.
