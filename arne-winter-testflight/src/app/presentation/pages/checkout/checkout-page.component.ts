import {HttpErrorResponse} from "@angular/common/http";
import {ChangeDetectionStrategy, Component, computed, inject} from "@angular/core";
import {toObservable, toSignal} from "@angular/core/rxjs-interop";
import {ReactiveFormsModule} from "@angular/forms";
import {ActivatedRoute} from "@angular/router";
import type {Observable} from "rxjs";
import {catchError, combineLatest, map, of, startWith, switchMap} from "rxjs";

import type {Vehicle} from "@domain";
import {GetVehicleByIdService} from "@application/services/get-vehicle-by-id.service";
import {VehicleListStore} from "@presentation/state";
import {CheckoutStepsComponent} from "./components/checkout-steps/checkout-steps.component";
import {CheckoutSummaryComponent} from "./components/checkout-summary/checkout-summary.component";
import type {CheckoutFormField, CheckoutSummary} from "./checkout-page.models";
import {PATTERN_ERROR_MESSAGES} from "./checkout-page.models";
import {
  buildCheckoutSummary,
  createCheckoutForm,
  isPatternErrorField,
  NOT_FOUND_MESSAGE,
  parseVehicleId,
} from "./checkout-page.utils";

/**
 * Default error message shown when the vehicle request fails.
 */
const DEFAULT_ERROR_MESSAGE = "Fahrzeugdaten konnten nicht geladen werden. Bitte versuche es erneut.";

/**
 * Status values for the vehicle-by-id request.
 */
type VehicleByIdStatus = "idle" | "loading" | "success" | "error";

/**
 * State shape for a single vehicle lookup.
 */
interface VehicleByIdState {
  /** Current request status for the vehicle lookup. */
  status: VehicleByIdStatus;
  /** Loaded vehicle data when the request succeeds. */
  data: Vehicle | null;
  /** Optional error message when the request fails. */
  errorMessage: string | null;
}

/**
 * Idle state before a lookup is triggered.
 */
const IDLE_BY_ID_STATE: VehicleByIdState = {
  status: "idle",
  data: null,
  errorMessage: null,
};

/**
 * Loading state for a vehicle-by-id request.
 */
const LOADING_BY_ID_STATE: VehicleByIdState = {
  status: "loading",
  data: null,
  errorMessage: null,
};

/**
 * Resolve a user-facing error message from a vehicle lookup failure.
 *
 * @param error Unknown error value from the request stream.
 * @returns Vehicle lookup state with a resolved message.
 */
const resolveByIdError = (error: unknown): VehicleByIdState => {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 404) {
      return {status: "success", data: null, errorMessage: null};
    }

    const payload = error.error;
    if (payload && typeof payload === "object" && "message" in payload) {
      const message = String((payload as {message?: unknown}).message ?? "").trim();
      if (message.length > 0) {
        return {status: "error", data: null, errorMessage: message};
      }
    }
  }

  return {status: "error", data: null, errorMessage: DEFAULT_ERROR_MESSAGE};
};

@Component({
  selector: "app-checkout-page",
  standalone: true,
  imports: [CheckoutStepsComponent, CheckoutSummaryComponent, ReactiveFormsModule],
  templateUrl: "./checkout-page.component.html",
  styleUrl: "./checkout-page.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly vehicleListStore = inject(VehicleListStore);
  private readonly getVehicleByIdService = inject(GetVehicleByIdService);

  /**
   * Reactive checkout form with validation rules.
   */
  readonly form = createCheckoutForm();

  /**
   * Current vehicle id extracted from the route.
   */
  readonly vehicleId = toSignal(
    this.route.paramMap.pipe(map((params) => parseVehicleId(params.get("id")))),
    {initialValue: null},
  );

  /**
   * Vehicle found in the shared list, if available.
   */
  readonly listVehicle = computed((): Vehicle | null => {
    const id = this.vehicleId();
    if (!id) {
      return null;
    }
    return this.vehicleListStore.vehicles().find((vehicle) => vehicle.id === id) ?? null;
  });

  /**
   * State for the vehicle-by-id lookup when the list is missing the vehicle.
   */
  readonly vehicleByIdState = toSignal(
    combineLatest([
      toObservable(this.vehicleId),
      toObservable(this.listVehicle),
      toObservable(this.vehicleListStore.isLoading),
    ]).pipe(
      switchMap(([id, listVehicle, listLoading]): Observable<VehicleByIdState> => {
        if (!id || listVehicle || listLoading) {
          return of(IDLE_BY_ID_STATE);
        }

        return this.getVehicleByIdService.execute(id).pipe(
          map((vehicle): VehicleByIdState => ({
            status: "success",
            data: vehicle,
            errorMessage: null,
          })),
          startWith(LOADING_BY_ID_STATE),
          catchError((error: unknown) => of(resolveByIdError(error))),
        );
      }),
    ),
    {initialValue: IDLE_BY_ID_STATE},
  );

  /**
   * True while the vehicle list or the fallback lookup is loading.
   */
  readonly isLoading = computed((): boolean => {
    const byIdState = this.vehicleByIdState() ?? IDLE_BY_ID_STATE;
    return this.vehicleListStore.isLoading() || byIdState.status === "loading";
  });

  /**
   * Latest error message from the vehicle request flow.
   */
  readonly errorMessage = computed((): string | null => {
    const byIdState = this.vehicleByIdState() ?? IDLE_BY_ID_STATE;
    if (byIdState.status === "error") {
      return byIdState.errorMessage;
    }
    if (byIdState.status === "success") {
      return null;
    }
    return this.vehicleListStore.errorMessage();
  });

  /**
   * Selected vehicle based on the route parameter.
   */
  readonly vehicle = computed((): Vehicle | null => {
    const byIdState = this.vehicleByIdState() ?? IDLE_BY_ID_STATE;
    return this.listVehicle() ?? byIdState.data;
  });

  /**
   * Not-found message shown when the vehicle id is invalid or missing.
   */
  readonly notFoundMessage = computed((): string | null => {
    if (this.isLoading() || this.errorMessage()) {
      return null;
    }
    return this.vehicle() ? null : NOT_FOUND_MESSAGE;
  });

  /**
   * Prepared summary data for the checkout sidebar.
   */
  readonly summary = computed((): CheckoutSummary => buildCheckoutSummary(this.vehicle()));

  /**
   * Return true when a form field is invalid and should display a message.
   *
   * @param field Form control name.
   * @returns True when the field is invalid and interacted with.
   */
  isFieldInvalid(field: CheckoutFormField): boolean {
    const control = this.form.controls[field];
    return control.invalid && (control.dirty || control.touched);
  }

  /**
   * Resolve the validation message for a form field.
   *
   * @param field Form control name.
   * @returns Error message string or null when valid.
   */
  getFieldError(field: CheckoutFormField): string | null {
    const control = this.form.controls[field];
    if (!this.isFieldInvalid(field) || !control.errors) {
      return null;
    }

    if (control.errors["required"] || control.errors["requiredTrue"]) {
      return "Pflichtfeld";
    }

    if (control.errors["pattern"]) {
      return isPatternErrorField(field) ? PATTERN_ERROR_MESSAGES[field] : "Bitte gültigen Wert eingeben";
    }

    return "Bitte gültigen Wert eingeben";
  }

  /**
   * Handle checkout form submission and log the payload.
   */
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    console.log(this.form.getRawValue());
  }
}
