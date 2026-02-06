import type {FormControl} from '@angular/forms';

/**
 * Supported salutations for the checkout form.
 */
export type Salutation = 'Frau' | 'Herr';

/**
 * Typed controls used in the checkout form.
 */
export interface CheckoutFormControls {
  salutation: FormControl<Salutation>;
  firstName: FormControl<string>;
  lastName: FormControl<string>;
  street: FormControl<string>;
  houseNumber: FormControl<string>;
  postalCode: FormControl<string>;
  city: FormControl<string>;
  email: FormControl<string>;
  phone: FormControl<string>;
  privacyAccepted: FormControl<boolean>;
}

/**
 * List of supported form control names.
 */
export type CheckoutFormField = keyof CheckoutFormControls;

/**
 * Summary data shown in the checkout sidebar.
 */
export interface CheckoutSummary {
  title: string;
  imageUrl: string | null;
  imageAlt: string;
  priceLabel: string;
  downPaymentLabel: string;
  remainingLabel: string;
}

/**
 * Fields that share regex-based validation messaging.
 */
export type PatternErrorField = 'houseNumber' | 'postalCode' | 'email' | 'phone';

/**
 * Error messages shown when pattern validation fails.
 */
export const PATTERN_ERROR_MESSAGES: Record<PatternErrorField, string> = {
  houseNumber: 'Bitte gültige Hausnummer eingeben',
  postalCode: 'Bitte gültige PLZ eingeben',
  email: 'Bitte gültige E-Mail-Adresse eingeben',
  phone: 'Bitte gültige Telefonnummer eingeben',
};
