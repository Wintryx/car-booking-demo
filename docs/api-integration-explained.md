# API Integration - Explanation & Simplification Options

This document explains how the current API integration works, which files are involved, and what simpler alternatives exist.

## 1) Files and Responsibilities

### Domain
- `src/app/domain/entities/vehicle.ts`
  - Pure domain models (Vehicle, CompareCategory, etc.).
- `src/app/domain/repositories/vehicle.repository.ts`
  - Repository contract for fetching vehicles.

### Application
- `src/app/application/services/get-vehicles.service.ts`
  - Service that returns all vehicles (list/compare use cases).
- `src/app/application/services/get-vehicle-by-id.service.ts`
  - Service that returns a single vehicle by id (checkout use case).

### Infrastructure
- `src/app/infrastructure/api/mock-api.data-source.ts`
  - Loads the JSON from `/api-data/response.json` via HttpClient.
  - Uses HttpBackend to bypass interceptors and avoid recursion.
- `src/app/infrastructure/api/mock-api.interceptor.ts`
  - Mocks `/api/*` endpoints:
    - `GET /api/vehicles`
    - `GET /api/vehicles/:id`
  - Adds a fixed delay (300 ms).
  - Supports error simulation with `?forceError=1`.
- `src/app/infrastructure/mappers/vehicle.mapper.ts`
  - Maps raw API payload -> normalized domain models.
- `src/app/infrastructure/repositories/http-vehicle.repository.ts`
  - Calls the mocked endpoints.
  - Uses TransferState on the server to avoid double fetches.
  - Caches data in memory.

### App Configuration
- `src/app/app.config.ts`
  - Registers the interceptor and repository binding.

### State (UI-facing)
- `src/app/presentation/state/vehicle-list.store.ts`
  - Central store for the vehicle list (loading/error/vehicles/sortedVehicles).

## 2) Request Flow (Example: Home Page)

1. UI reads `VehicleListStore`.
   - File: `src/app/presentation/pages/home/home-page.component.ts`
2. Store calls `GetVehiclesService.execute()` once.
   - File: `src/app/presentation/state/vehicle-list.store.ts`
3. Service calls `VehicleRepository.getAll()`.
   - File: `src/app/application/services/get-vehicles.service.ts`
4. `HttpVehicleRepository` requests `GET /api/vehicles`.
   - File: `src/app/infrastructure/repositories/http-vehicle.repository.ts`
5. `mock-api.interceptor` intercepts the request.
   - File: `src/app/infrastructure/api/mock-api.interceptor.ts`
6. Interceptor loads JSON via `MockApiDataSource`.
   - File: `src/app/infrastructure/api/mock-api.data-source.ts`
7. Response is delayed by 300 ms.
   - File: `src/app/infrastructure/api/mock-api.interceptor.ts`
8. Repository maps API -> domain (mapper).
   - File: `src/app/infrastructure/mappers/vehicle.mapper.ts`
9. Store exposes normalized data to the UI.
   - File: `src/app/presentation/state/vehicle-list.store.ts`

## 3) Why It Feels "Complex"

This follows DDD/SOLID:
- UI never touches raw JSON.
- API can be swapped later without rewriting UI.
- Easy to test each layer in isolation.

For a small app it can feel verbose, but it shows senior-level structure.

## 4) Simpler Alternatives

### Option A (Simpler but still clean)
- Remove the application-service layer.
- Use a single `VehicleService` directly in the UI.
- Keep repository + mapper.

**Pros:** less files, still structured  
**Cons:** less separation of concerns

### Option B (Very simple)
- One service loads `/api-data/response.json` directly.
- No repository or mapper.

**Pros:** shortest implementation  
**Cons:** not "senior" and less maintainable

## 5) Recommendation

For this test task:
- Current structure is professional.
- If it feels too heavy, Option A is a good compromise.
