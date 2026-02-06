import {FormControl, FormGroup, Validators} from '@angular/forms';

import type {Vehicle} from '@domain';
import {formatChfPrice} from '@shared';
import {PATTERN_ERROR_MESSAGES} from './checkout-page.models';
import type {
  CheckoutFormControls,
  CheckoutSummary,
  CheckoutFormField,
  PatternErrorField,
  Salutation,
} from './checkout-page.models';

/**
 * Down payment amount displayed in the checkout summary.
 */
export const DOWN_PAYMENT_AMOUNT = 500;

/**
 * Placeholder text used when a value is missing.
 */
export const PLACEHOLDER_VALUE = '-';

/**
 * Default error text for unknown vehicle identifiers.
 */
export const NOT_FOUND_MESSAGE = 'Fahrzeug nicht gefunden.';

/**
 * Validation pattern for email addresses.
 */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validation pattern for numeric house numbers.
 */
export const HOUSE_NUMBER_PATTERN = /^\d+$/;

/**
 * Validation pattern for Swiss postal codes (5 digits).
 */
export const POSTAL_CODE_PATTERN = /^\d{5}$/;

/**
 * Validation pattern for phone numbers (tolerant format).
 */
export const PHONE_PATTERN = /^[0-9 +()\-]{6,}$/;

/**
 * Create the reactive checkout form with validation rules.
 *
 * @returns Typed checkout form group.
 */
export const createCheckoutForm = (): FormGroup<CheckoutFormControls> => {
  return new FormGroup<CheckoutFormControls>(
    {
      salutation: new FormControl<Salutation>('Frau', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      firstName: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      lastName: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      street: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      houseNumber: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(HOUSE_NUMBER_PATTERN)],
      }),
      postalCode: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(POSTAL_CODE_PATTERN)],
      }),
      city: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      email: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(EMAIL_PATTERN)],
      }),
      phone: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(PHONE_PATTERN)],
      }),
      privacyAccepted: new FormControl<boolean>(false, {
        nonNullable: true,
        validators: [Validators.requiredTrue],
      }),
    },
    {updateOn: 'change'},
  );
};

/**
 * Parse a numeric vehicle id from the router parameter.
 *
 * @param value Raw route parameter string.
 * @returns Parsed id or null if invalid.
 */
export const parseVehicleId = (value: string | null): number | null => {
  if (!value) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

/**
 * Resolve a hero image URL from the vehicle media collection.
 *
 * @param vehicle Vehicle data to inspect.
 * @returns Best available image URL or null.
 */
export const resolveVehicleImageUrl = (vehicle: Vehicle | null): string | null => {
  return vehicle?.imagesMain[0]?.url ?? vehicle?.images[0]?.url ?? null;
};

/**
 * Build the sidebar summary for the current vehicle.
 *
 * @param vehicle Selected vehicle or null.
 * @returns Summary information for the checkout sidebar.
 */
export const buildCheckoutSummary = (vehicle: Vehicle | null): CheckoutSummary => {
  const price = vehicle?.priceBuy ?? null;
  const imageUrl = resolveVehicleImageUrl(vehicle);
  const title = vehicle?.modelText ?? PLACEHOLDER_VALUE;

  if (price === null) {
    return {
      title,
      imageUrl,
      imageAlt: title,
      priceLabel: PLACEHOLDER_VALUE,
      downPaymentLabel: PLACEHOLDER_VALUE,
      remainingLabel: PLACEHOLDER_VALUE,
    };
  }

  const formattedPrice = formatChfPrice(price);
  const formattedDownPayment = formatChfPrice(DOWN_PAYMENT_AMOUNT);
  const formattedRemaining = formatChfPrice(price - DOWN_PAYMENT_AMOUNT);

  return {
    title,
    imageUrl,
    imageAlt: title,
    priceLabel: `CHF ${formattedPrice}.-`,
    downPaymentLabel: `- CHF ${formattedDownPayment}.-`,
    remainingLabel: `CHF ${formattedRemaining}.-`,
  };
};

/**
 * Type guard for pattern-based error fields.
 *
 * @param field Form control name.
 * @returns True when the field has a pattern-specific message.
 */
export const isPatternErrorField = (field: CheckoutFormField): field is PatternErrorField => {
  return field in PATTERN_ERROR_MESSAGES;
};
