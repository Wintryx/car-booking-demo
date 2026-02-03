# App Structure (DDD + SOLID)

Purpose: define the planned project structure and dependency rules before implementation.

## Goals
- Clear separation of concerns (SOLID).
- DDD-oriented layers with explicit dependency direction.
- Scalable structure even for a small app.
- SSR-safe boundaries.

## Dependency Rule (top -> down only)
presentation -> application -> domain
infrastructure -> application -> domain
No layer may depend on presentation.
Domain depends on nothing outside itself.

## Proposed Folder Structure (Angular)
All paths are relative to the app root `arne-winter-testflight/`.
```
arne-winter-testflight/
  src/
    app/
      presentation/
        pages/
          home/
          compare/
          checkout/
        components/
        layout/
        routes/
      application/
        use-cases/
        services/
        ports/
        dto/
      domain/
        entities/
        value-objects/
        aggregates/
        services/
        repositories/
      infrastructure/
        api/
        adapters/
        mappers/
        data/
      shared/
        ui/
        utils/
        types/
      core/
        config/
        constants/
        guards/
        interceptors/
```

## Layer Responsibilities
- presentation: UI, routing, view models, user interaction.
- application: use-cases, orchestration, app-level services; depends on domain abstractions.
- domain: business rules, entities/value objects, repository interfaces.
- infrastructure: concrete implementations (API access, data mapping, storage).
- shared: reusable UI and utilities with no domain coupling.
- core: app-wide configuration, guards, interceptors.

## Example Flow (Checkout)
presentation -> use-case (application) -> repository interface (domain)
infrastructure implements repository (api/data adapter)

## Testing (Vitest)
- Unit tests for domain and application layers.
- Component tests for presentation.
- Mock infrastructure via ports/interfaces.

## Tooling
- Linter enabled.
- Prettier for formatting.
- Angular strict types enabled.

## Notes
- Keep features isolated (home/compare/checkout).
- Use OnPush and trackBy in presentation lists.
- SSR: guard browser-only APIs (window/document). Hydration only if agreed.
- Assets live in repo root; copy into `arne-winter-testflight/public/` (chosen) instead of extending `angular.json` outside app root.
- Asset folders are static files only; they are not part of the DDD code structure.
- Use barrel files (`index.ts`) only at layer boundaries (presentation/shared/core); avoid empty barrels.
