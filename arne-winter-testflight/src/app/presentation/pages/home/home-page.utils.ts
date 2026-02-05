import type {Vehicle} from '../../../domain/entities/vehicle';
import {formatChfPrice, getFirstLine} from '../../../shared';
import type {VehicleCard} from '../../models';

/**
 * Extract a short description line for the home page cards.
 *
 * @param vehicle Domain vehicle data.
 * @returns Single-line description for the slider card.
 */
const getVehicleDescription = (vehicle: Vehicle): string => {
  const source = vehicle.description || vehicle.specialDescription || '';
  return getFirstLine(source);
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
  const formattedPrice = formatChfPrice(price);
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
    imageUrl: image?.url ?? '',
    imageAlt: image?.alternativeText ?? vehicle.modelText,
    priceLabel: getVehiclePriceLabel(vehicle),
    hasThreeSixty: vehicle.hasThreeSixty,
  };
};
