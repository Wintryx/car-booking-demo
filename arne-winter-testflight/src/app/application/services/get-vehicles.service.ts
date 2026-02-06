import {inject, Injectable} from '@angular/core';
import type {Observable} from 'rxjs';

import {VEHICLE_REPOSITORY} from '@domain';
import type {Vehicle} from '@domain';

/**
 * Service for loading all vehicles for list and compare views.
 */
@Injectable({providedIn: 'root'})
export class GetVehiclesService {
  private readonly vehicleRepository = inject(VEHICLE_REPOSITORY);

  /**
   * Execute the service operation.
   *
   * @returns Observable stream of all vehicles.
   */
  execute(): Observable<Vehicle[]> {
    return this.vehicleRepository.getAll();
  }
}
