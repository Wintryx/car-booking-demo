import {ChangeDetectionStrategy, Component, computed, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {catchError, map, of, startWith} from 'rxjs';

import {GetVehiclesService} from '../../../application/services/get-vehicles.service';
import type {Vehicle} from '../../../domain/entities/vehicle';
import {
  buildCompareHeaderCards,
  buildCompareSections,
  buildErrorState,
  LOADING_STATE,
} from './compare-page.utils';
import type {CompareHeaderCard, CompareListState, CompareTableSection} from './compare-page.utils';

@Component({
  selector: 'app-compare-page',
  templateUrl: './compare-page.component.html',
  styleUrl: './compare-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComparePageComponent {
  private readonly getVehiclesService = inject(GetVehiclesService);
  private readonly router = inject(Router);

  /**
   * Signal holding the latest compare state for the page.
   */
  private readonly compareState = toSignal(
    this.getVehiclesService.execute().pipe(
      map((vehicles): CompareListState => ({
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
   * True while the comparison data is being loaded.
   */
  readonly isLoading = computed((): boolean => this.compareState().status === 'loading');

  /**
   * Latest error message when the compare request fails.
   */
  readonly errorMessage = computed((): string | null => this.compareState().errorMessage);

  /**
   * Loaded vehicles for the compare table header.
   */
  readonly vehicles = computed((): Vehicle[] => this.compareState().data);

  /**
   * Prepared compare sections for the table body.
   */
  readonly sections = computed((): CompareTableSection[] => buildCompareSections(this.vehicles()));

  /**
   * Header cards rendered above the comparison rows.
   */
  readonly headerCards = computed((): CompareHeaderCard[] => buildCompareHeaderCards(this.vehicles()));

  /**
   * Navigate to the checkout page for the selected vehicle.
   *
   * @param vehicleId Selected vehicle id.
   */
  onSelectVehicle(vehicleId: number): void {
    void this.router.navigate(['/checkout', vehicleId]);
  }
}

