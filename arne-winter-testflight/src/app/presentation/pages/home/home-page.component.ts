import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {Router, RouterLink} from '@angular/router';
import {catchError, map, of, startWith} from 'rxjs';

import {GetVehiclesService} from '../../../application/services/get-vehicles.service';
import {VehicleSliderComponent} from '../../components';
import type {VehicleCard} from '../../models';
import {buildErrorState, LOADING_STATE, mapVehicleToCard} from './home-page.utils';
import type {VehicleListState} from './home-page.utils';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, VehicleSliderComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  private readonly getVehiclesService = inject(GetVehiclesService);
  private readonly router = inject(Router);

  /**
   * Signal holding the latest vehicle list state for the page.
   */
  private readonly vehiclesState = toSignal(
    this.getVehiclesService.execute().pipe(
      map((vehicles): VehicleListState => ({
        status: 'success',
        data: vehicles,
        errorMessage: null,
      })),
      startWith(LOADING_STATE),
      catchError((error: unknown) => of(buildErrorState(error))),
    ),
    {initialValue: LOADING_STATE},
  );

  /**
   * True while the vehicle list is being loaded.
   */
  readonly isLoading = computed((): boolean => this.vehiclesState().status === 'loading');

  /**
   * Latest error message when the list request fails.
   */
  readonly errorMessage = computed((): string | null => this.vehiclesState().errorMessage);

  /**
   * Slider cards derived from the latest vehicle data.
   */
  readonly vehicleCards = computed((): VehicleCard[] => this.vehiclesState().data.map(mapVehicleToCard));

  /**
   * Navigate to the checkout page for the selected vehicle.
   *
   * @param vehicleId Selected vehicle id.
   */
  onSelectVehicle(vehicleId: number): void {
    void this.router.navigate(['/checkout', vehicleId]);
  }
}
