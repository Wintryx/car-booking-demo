import { inject, Injectable } from "@angular/core";
import type { Vehicle } from "../../domain/entities/vehicle";
import { VEHICLE_REPOSITORY } from "../../domain/repositories/vehicle.repository";
import type { Observable } from "rxjs";

/**
 * Service for loading a vehicle by its identifier.
 */
@Injectable({ providedIn: "root" })
export class GetVehicleByIdService {
  private readonly repository = inject(VEHICLE_REPOSITORY);

  /**
   * Execute the service operation for a specific vehicle id.
   *
   * @param id Vehicle identifier.
   * @returns Observable stream of the vehicle or null when not found.
   */
  execute(id: number): Observable<Vehicle | null> {
    return this.repository.getById(id);
  }
}
