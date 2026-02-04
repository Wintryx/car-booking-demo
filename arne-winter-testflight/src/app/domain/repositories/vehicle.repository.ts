import { InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Vehicle } from '../entities/vehicle';

/**
 * Repository abstraction for vehicle data access.
 *
 * Implementations can fetch from HTTP, mocks, or other data sources.
 */
export interface VehicleRepository {
  /**
   * Fetch all vehicles for list and compare views.
   *
   * @returns Observable stream of all vehicles.
   */
  getAll(): Observable<Vehicle[]>;

  /**
   * Fetch a single vehicle by its identifier.
   *
   * @param id Vehicle identifier.
   * @returns Observable stream of the vehicle or null when not found.
   */
  getById(id: number): Observable<Vehicle | null>;
}

/**
 * Injection token for the active vehicle repository implementation.
 *
 * Allows swapping implementations without changing consumers.
 */
export const VEHICLE_REPOSITORY = new InjectionToken<VehicleRepository>('VehicleRepository');
