import { isPlatformServer } from "@angular/common";
import { HttpClient } from "@angular/common/http";
import { inject, Injectable, makeStateKey, PLATFORM_ID, TransferState } from "@angular/core";
import type { StateKey } from "@angular/core";
import type { Observable } from "rxjs";
import { map, of, shareReplay, switchMap, tap } from "rxjs";

import type { Vehicle } from "../../domain/entities/vehicle";
import type { VehicleRepository } from "../../domain/repositories/vehicle.repository";
import type { ApiResponse, ApiVehicle } from "../api/vehicle-api.models";
import { mapVehicle } from "../mappers/vehicle.mapper";

/**
 * Sort vehicles using the backend-provided sorting index.
 *
 * Items without a sorting value are placed at the end.
 *
 * @param vehicles Normalized vehicles to sort.
 * @returns Sorted vehicle list.
 */
const sortVehicles = (vehicles: Vehicle[]): Vehicle[] => {
  return [...vehicles].sort((left, right): number => {
    const leftSort = left.sorting ?? Number.MAX_SAFE_INTEGER;
    const rightSort = right.sorting ?? Number.MAX_SAFE_INTEGER;
    return leftSort - rightSort;
  });
};

/**
 * Http-based repository that fetches vehicles via the mock API.
 *
 * Uses TransferState on the server to avoid duplicate client requests
 * and keeps an in-memory cache for repeated lookups.
 */
@Injectable({ providedIn: "root" })
export class HttpVehicleRepository implements VehicleRepository {
  private readonly http = inject(HttpClient);
  private readonly transferState = inject(TransferState);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly allKey = makeStateKey<Vehicle[]>("vehicles.all");
  private allVehicles$?: Observable<Vehicle[]>;
  private readonly vehicleByIdCache = new Map<number, Observable<Vehicle | null>>();

  /**
   * Retrieve all vehicles, using TransferState and in-memory caching.
   *
   * @returns Observable stream of normalized vehicles.
   */
  getAll(): Observable<Vehicle[]> {
    if (this.transferState.hasKey(this.allKey)) {
      const cached = this.transferState.get<Vehicle[]>(this.allKey, []);
      this.transferState.remove(this.allKey);
      return of(cached);
    }

    if (!this.allVehicles$) {
      this.allVehicles$ = this.http.get<ApiResponse<ApiVehicle[]>>("/api/vehicles").pipe(
        map((response): Vehicle[] => sortVehicles(response.data.map(mapVehicle))),
        tap((vehicles): void => {
          if (isPlatformServer(this.platformId)) {
            this.transferState.set(this.allKey, vehicles);
          }
        }),
        shareReplay(1),
      );
    }

    return this.allVehicles$;
  }

  /**
   * Retrieve a single vehicle by id, with TransferState support.
   *
   * @param id Vehicle identifier.
   * @returns Observable stream of the vehicle or null when not found.
   */
  getById(id: number): Observable<Vehicle | null> {
    const cached = this.vehicleByIdCache.get(id);
    if (cached) {
      return cached;
    }

    const key = makeStateKey<Vehicle>(`vehicles.${id}`);
    if (this.transferState.hasKey(key)) {
      const value = this.transferState.get<Vehicle | null>(key, null);
      this.transferState.remove(key);
      const cachedValue$ = of(value);
      this.vehicleByIdCache.set(id, cachedValue$);
      return cachedValue$;
    }

    /**
     * Prefer the cached list request to avoid an extra HTTP call when the
     * full vehicle list has already been loaded.
     */
    if (this.allVehicles$) {
      const request$ = this.allVehicles$.pipe(
        map((vehicles): Vehicle | null => vehicles.find((vehicle) => vehicle.id === id) ?? null),
        switchMap((vehicle) => (vehicle ? of(vehicle) : this.requestVehicleById(id, key))),
        shareReplay(1),
      );
      this.vehicleByIdCache.set(id, request$);
      return request$;
    }

    const request$ = this.requestVehicleById(id, key);

    this.vehicleByIdCache.set(id, request$);
    return request$;
  }

  /**
   * Fetch a vehicle by id from the mock API and update TransferState.
   *
   * @param id Vehicle identifier.
   * @param key TransferState key for the vehicle.
   * @returns Observable stream of the vehicle or null when not found.
   */
  private requestVehicleById(id: number, key: StateKey<Vehicle>): Observable<Vehicle | null> {
    return this.http.get<ApiResponse<ApiVehicle>>(`/api/vehicles/${id}`).pipe(
      map((response): Vehicle => mapVehicle(response.data)),
      tap((vehicle): void => {
        if (isPlatformServer(this.platformId)) {
          this.transferState.set(key, vehicle);
        }
      }),
      shareReplay(1),
    );
  }
}
