# Data Loading Flow (Home/Compare/Checkout)

Ziel: kompakte, aber nachvollziehbare Beschreibung, wie Fahrzeugdaten geladen, gecacht und in den UI-Pages genutzt werden.

## Ablauf (Schritt fuer Schritt)
1) **UI ruft Store ab**
   - Home/Compare lesen aus dem Store:
     - `src/app/presentation/pages/home/home-page.component.ts`
     - `src/app/presentation/pages/compare/compare-page.component.ts`
   - Beide nutzen `VehicleListStore`:
     - `src/app/presentation/state/vehicle-list.store.ts`

2) **Store startet Datenfluss**
   - `VehicleListStore` startet den Request einmalig via `GetVehiclesService.execute()`:
     - `src/app/presentation/state/vehicle-list.store.ts`
     - `src/app/application/services/get-vehicles.service.ts`
   - Ergebnis wird als Signal (`isLoading`, `errorMessage`, `vehicles`, `sortedVehicles`) fuer alle Pages bereitgestellt.

3) **Service delegiert an Repository**
   - `GetVehiclesService` nutzt die Repository-Abstraktion:
     - `src/app/application/services/get-vehicles.service.ts`
     - `src/app/domain/repositories/vehicle.repository.ts`
   - Die konkrete Implementierung wird per DI gebunden:
     - `src/app/app.config.ts` -> `HttpVehicleRepository`

4) **Repository macht den HTTP-Call (mit Cache & TransferState)**
   - `HttpVehicleRepository.getAll()`:
     - `src/app/infrastructure/repositories/http-vehicle.repository.ts`
   - Laedt `GET /api/vehicles`, mappt die Daten und cached via `shareReplay(1)`.
   - Auf SSR: `TransferState` wird befuellt, damit der Client nicht neu laden muss.

5) **Mock-API faengt Requests ab**
   - `mockApiInterceptor` interceptet `/api/*`:
     - `src/app/infrastructure/api/mock-api.interceptor.ts`
   - Holt die JSON aus der Data-Source:
     - `src/app/infrastructure/api/mock-api.data-source.ts`
   - Die Data-Source liest aus:
     - `public/api-data/response.json`

6) **Mapping in Domain-Model**
   - Roh-Payload wird gemappt zu Domain-Entities:
     - `src/app/infrastructure/mappers/vehicle.mapper.ts`
     - `src/app/infrastructure/api/vehicle-api.models.ts`
     - `src/app/domain/entities/vehicle.ts`

7) **UI nutzt die normalisierten Daten**
   - Home: Mapping zu `VehicleCard` (Slider):
     - `src/app/presentation/pages/home/home-page.utils.ts`
   - Compare: Section/Row-Mapping:
     - `src/app/presentation/pages/compare/compare-page.utils.ts`

## getById-Optimierung
- `HttpVehicleRepository.getById()` versucht zuerst:
  1) `TransferState`
  2) Bereits geladene Liste aus `getAll()`
  3) Fallback: `GET /api/vehicles/:id`
- Datei:
  - `src/app/infrastructure/repositories/http-vehicle.repository.ts`

## Fehler-Handling
- Fehlertexte werden im Store zentralisiert:
  - `src/app/presentation/state/vehicle-list.store.ts`
- UI zeigt den Store-Fehler an (z. B. Compare-Statuszeile):
  - `src/app/presentation/pages/compare/compare-page.component.html`

## Caching-Stellen
- `HttpVehicleRepository` cached `getAll()` und `getById()`:
  - `src/app/infrastructure/repositories/http-vehicle.repository.ts`

## Sortierung
- Sortierung passiert im Store (nicht im Repository):
  - `src/app/presentation/state/vehicle-list.store.ts`
  - `src/app/shared/utils/vehicle-sort.ts`

## Simplify-Optionen (falls gewuenscht)
Diese Punkte sind bewusst **nicht** umgesetzt, aber waeren moegliche Vereinfachungen:
- **TransferState entfernen (nur CSR)**
  - Wenn SSR keine Rolle spielt, kann TransferState entfallen.
- **Service-Schicht ueberspringen**
  - `VehicleListStore` koennte direkt das Repository nutzen, statt ueber `GetVehiclesService` zu gehen.
  - Vorteil: weniger Schichten, weniger Boilerplate.
  - Nachteil: weniger klare Trennung von Use-Cases und UI-State, geringere Testbarkeit.
