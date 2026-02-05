import {HttpErrorResponse} from '@angular/common/http';

import type {Vehicle} from '../../../domain/entities/vehicle';
import type {VehicleCard} from '../../models';

/**
 * Fallback image URL used when the API does not provide imagery.
 */
const FALLBACK_IMAGE_URL = '/api-images/img_01.avif';
/**
 * Default error message shown when no API message is available.
 */
const DEFAULT_ERROR_MESSAGE = 'Fahrzeuge konnten nicht geladen werden. Bitte versuche es erneut.';
/**
 * Shared formatter for CHF price labels.
 */
const PRICE_FORMATTER = new Intl.NumberFormat('de-CH', {maximumFractionDigits: 0});

/**
 * UI state for the vehicle list on the home page.
 */
export interface VehicleListState {
  /** Current request status for the vehicle list. */
  status: 'loading' | 'success' | 'error';
  /** Normalized vehicle data when the request succeeds. */
  data: Vehicle[];
  /** Optional user-facing error message for failed requests. */
  errorMessage: string | null;
}

/**
 * Initial loading state before the API responds.
 */
export const LOADING_STATE: VehicleListState = {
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
export const buildErrorState = (error: unknown): VehicleListState => {
  return {
    status: 'error',
    data: [],
    errorMessage: getErrorMessage(error),
  };
};

/**
 * Extract a short description line for the home page cards.
 *
 * @param vehicle Domain vehicle data.
 * @returns Single-line description for the slider card.
 */
const getVehicleDescription = (vehicle: Vehicle): string => {
  const source = vehicle.description || vehicle.specialDescription || '';
  const [firstLine] = source.split(/\r?\n/);
  return (firstLine ?? '').trim();
};

/**
 * Build the CTA label for the vehicle card based on pricing.
 *
 * @param vehicle Domain vehicle data.
 * @returns CTA label with formatted CHF price.
 */
const getVehiclePriceLabel = (vehicle: Vehicle): string => {
  const price = vehicle.priceBuy ?? vehicle.priceLease;
  if (price === null || price === undefined) {
    return 'Jetzt vorbestellen';
  }
  const formattedPrice = PRICE_FORMATTER.format(price);
  return `Jetzt vorbestellen für CHF ${formattedPrice}.-`;
};

/**
 * Resolve the primary marketing image for a vehicle.
 *
 * @param vehicle Domain vehicle data.
 * @returns Best-fit media entry for the home slider.
 */
const getVehicleImage = (vehicle: Vehicle): Vehicle['imagesMain'][number] | null => {
  const [primary] = vehicle.imagesMain;
  if (primary) {
    return primary;
  }

  const [fallback] = vehicle.images;
  return fallback ?? null;
};

/**
 * Convert a domain vehicle into a lightweight slider card model.
 *
 * @param vehicle Domain vehicle data.
 * @returns Presentation card data for the slider.
 */
export const mapVehicleToCard = (vehicle: Vehicle): VehicleCard => {
  const image = getVehicleImage(vehicle);

  return {
    id: vehicle.id,
    title: vehicle.modelText,
    description: getVehicleDescription(vehicle),
    imageUrl: image?.url ?? FALLBACK_IMAGE_URL,
    imageAlt: image?.alternativeText ?? vehicle.modelText,
    priceLabel: getVehiclePriceLabel(vehicle),
    hasThreeSixty: vehicle.hasThreeSixty,
  };
};
