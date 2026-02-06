import {ChangeDetectionStrategy, Component, computed, inject} from "@angular/core";
import {toSignal} from "@angular/core/rxjs-interop";
import {ReactiveFormsModule} from "@angular/forms";
import {ActivatedRoute} from "@angular/router";
import {map} from "rxjs";

import type {Vehicle} from "@domain";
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
   * True while the vehicle list is loading.
   */
  readonly isLoading = this.vehicleListStore.isLoading;

  /**
   * Latest error message from the vehicle list request.
   */
  readonly errorMessage = this.vehicleListStore.errorMessage;

  /**
   * Selected vehicle based on the route parameter.
   */
  readonly vehicle = computed((): Vehicle | null => {
    const id = this.vehicleId();
    if (!id) {
      return null;
    }
    return this.vehicleListStore.vehicles().find((vehicle) => vehicle.id === id) ?? null;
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
