import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {Router, RouterLink} from '@angular/router';

import {VehicleSliderComponent} from '@presentation/components';
import type {VehicleCard} from '@presentation/models';
import {VehicleListStore} from '@presentation/state';
import {mapVehicleToCard} from './home-page.utils';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, VehicleSliderComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePageComponent {
  private readonly vehicleListStore = inject(VehicleListStore);
  private readonly router = inject(Router);

  /**
   * True while the vehicle list is being loaded.
   */
  readonly isLoading = this.vehicleListStore.isLoading;

  /**
   * Latest error message when the list request fails.
   */
  readonly errorMessage = this.vehicleListStore.errorMessage;

  /**
   * Slider cards derived from the latest vehicle data.
   */
  readonly vehicleCards = computed((): VehicleCard[] => this.vehicleListStore.vehicles().map(mapVehicleToCard));

  /**
   * Navigate to the checkout page for the selected vehicle.
   *
   * @param vehicleId Selected vehicle id.
   */
  onSelectVehicle(vehicleId: number): void {
    void this.router.navigate(['/checkout', vehicleId]);
  }
}
