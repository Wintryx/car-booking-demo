import {HttpErrorResponse} from '@angular/common/http';
import {computed, inject, Injectable} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {catchError, map, of, startWith} from 'rxjs';

import {GetVehiclesService} from '@application/services/get-vehicles.service';
import type {Vehicle} from '@domain';
import {sortVehiclesBySorting} from '@shared';

/**
 * Default error message shown when no API message is available.
 */
const DEFAULT_ERROR_MESSAGE = 'Daten konnten nicht geladen werden. Bitte versuche es erneut.';

/**
 * UI state for the shared vehicle list.
 */
interface VehicleListState {
  /** Current request status for the vehicle list. */
  status: 'loading' | 'success' | 'error';
  /** Loaded vehicle data when the request succeeds. */
  data: Vehicle[];
  /** Optional user-facing error message for failed requests. */
  errorMessage: string | null;
}

/**
 * Initial loading state before the API responds.
 */
const LOADING_STATE: VehicleListState = {
  status: 'loading',
  data: [],
  errorMessage: null,
};

/**
 * Extract a user-facing error message from an HTTP error payload.
 *
 * @param error Unknown error value from the data stream.
 * @returns Message string suitable for UI display.
 */
const getErrorMessage = (error: unknown): string => {
  if (error instanceof HttpErrorResponse) {
    const payload = error.error;
    if (payload && typeof payload === 'object' && 'message' in payload) {
      const message = String((payload as {message?: unknown}).message ?? '').trim();
      if (message.length > 0) {
        return message;
      }
    }
  }

  return DEFAULT_ERROR_MESSAGE;
};

/**
 * Build an error state for the vehicle list.
 *
 * @param error Unknown error value from the data stream.
 * @returns Error state with a resolved message.
 */
const buildErrorState = (error: unknown): VehicleListState => {
  return {
    status: 'error',
    data: [],
    errorMessage: getErrorMessage(error),
  };
};

/**
 * Shared store for the vehicle list across pages.
 *
 * Keeps a single data stream for Home, Compare, and Checkout navigation.
 */
@Injectable({providedIn: 'root'})
export class VehicleListStore {
  private readonly getVehiclesService = inject(GetVehiclesService);

  /**
   * Signal holding the latest vehicle list state.
   */
  private readonly state = toSignal(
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
  readonly isLoading = computed((): boolean => this.state().status === 'loading');

  /**
   * Latest error message when the list request fails.
   */
  readonly errorMessage = computed((): string | null => this.state().errorMessage);

  /**
   * Loaded vehicles for the UI layers.
   */
  readonly vehicles = computed((): Vehicle[] => this.state().data);

  /**
   * Vehicles sorted by backend sorting index (optional on-demand view).
   */
  readonly sortedVehicles = computed((): Vehicle[] => sortVehiclesBySorting(this.vehicles()));
}
