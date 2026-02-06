import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {Router} from '@angular/router';

import {VehicleListStore} from '@presentation/state';
import {buildCompareHeaderCards, buildCompareSections} from './compare-page.utils';
import type {CompareHeaderCard, CompareTableSection} from './compare-page.utils';

@Component({
  selector: 'app-compare-page',
  standalone: true,
  templateUrl: './compare-page.component.html',
  styleUrl: './compare-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComparePageComponent {
  private readonly vehicleListStore = inject(VehicleListStore);
  private readonly router = inject(Router);

  /**
   * True while the comparison data is being loaded.
   */
  readonly isLoading = this.vehicleListStore.isLoading;

  /**
   * Latest error message when the compare request fails.
   */
  readonly errorMessage = this.vehicleListStore.errorMessage;

  /**
   * Header cards rendered above the comparison rows.
   */
  readonly headerCards = computed((): CompareHeaderCard[] =>
    buildCompareHeaderCards(this.vehicleListStore.vehicles()),
  );

  /**
   * Prepared compare sections for the table body.
   */
  readonly sections = computed((): CompareTableSection[] =>
    buildCompareSections(this.vehicleListStore.vehicles()),
  );

  /**
   * Navigate to the checkout page for the selected vehicle.
   *
   * @param vehicleId Selected vehicle id.
   */
  onSelectVehicle(vehicleId: number): void {
    void this.router.navigate(['/checkout', vehicleId]);
  }
}
