import type {
  AdditionalFee,
  Badge,
  CompareCategory,
  CompareEquipment,
  CompareKey,
  MediaImage,
  Vehicle,
} from '@domain';
import type {
  ApiAdditionalFee,
  ApiBadge,
  ApiCompareCategory,
  ApiCompareEquipment,
  ApiMedia,
  ApiVehicle,
} from '../api/vehicle-api.models';

/**
 * Determine whether the API payload contains enough 360-degree imagery.
 *
 * @param api Raw API vehicle payload.
 * @returns True when the variant imagery meets the badge threshold.
 */
const hasThreeSixtyImages = (api: ApiVehicle): boolean => {
  const totalFrames = (api.variant ?? []).reduce((sum, variant): number => {
    return sum + (variant.imagesThreeSixty ?? []).length;
  }, 0);

  return totalFrames >= 26;
};

/**
 * Resolve a primary media collection, falling back to the first variant payload.
 *
 * @param api Raw API vehicle payload.
 * @param key Media field to read from the variant.
 * @returns Media list for the vehicle.
 */
const resolveVariantMedia = (api: ApiVehicle, key: 'images' | 'imagesMain'): ApiMedia[] => {
  const primary = api[key] ?? [];
  if (primary.length > 0) {
    return primary;
  }

  const [variant] = api.variant ?? [];
  return variant?.[key] ?? [];
};

/**
 * Map API vehicle payload into the domain model.
 *
 * @param api Raw API vehicle payload.
 * @returns Normalized domain vehicle.
 */
export const mapVehicle = (api: ApiVehicle): Vehicle => {
  const imagesMain = resolveVariantMedia(api, 'imagesMain');
  const images = resolveVariantMedia(api, 'images');

  return {
    id: api.id,
    sorting: api.sorting ?? null,
    hasThreeSixty: hasThreeSixtyImages(api),
    modelText: api.modelText,
    modelCode: api.modelCode ?? null,
    description: api.description ?? '',
    specialDescription: api.specialDescription ?? null,
    priceBuy: api.priceBuy ?? null,
    priceLease: api.priceLease ?? null,
    compareCategories: (api.compare_categories ?? []).map(mapCompareCategory),
    compareEquipments: (api.compare_equipments ?? []).map(mapCompareEquipment),
    badges: (api.badges ?? []).map(mapBadge),
    images: images.map(mapMedia),
    imagesMain: imagesMain.map(mapMedia),
    additionalFees: (api.additional_fees ?? []).map(mapAdditionalFee),
    onlineSalesUrl: api.onlineSalesUrl ?? null,
  };
};

/**
 * Map API compare category into the domain model.
 *
 * @param api Raw API compare category.
 * @returns Normalized compare category.
 */
const mapCompareCategory = (api: ApiCompareCategory): CompareCategory => {
  return {
    id: api.id,
    sorting: api.sorting ?? null,
    categoryId: api.categoryId.trim(),
    label: api.label,
    compareKeys: (api.compareKeys ?? []).map(
      (key): CompareKey => ({
        id: key.id,
        key: key.key.trim(),
        sorting: key.sorting ?? null,
      }),
    ),
  };
};

/**
 * Map API compare equipment into the domain model.
 *
 * @param api Raw API compare equipment entry.
 * @returns Normalized compare equipment entry.
 */
const mapCompareEquipment = (api: ApiCompareEquipment): CompareEquipment => {
  return {
    id: api.id,
    label: api.label,
    value: api.value ?? null,
    isBinary: api.isBinary,
    key: api.key.trim(),
    isBinaryValue: api.isBinaryValue ?? null,
  };
};

/**
 * Map API badge into the domain model.
 *
 * @param api Raw API badge entry.
 * @returns Normalized badge entry.
 */
const mapBadge = (api: ApiBadge): Badge => {
  return {
    id: api.id,
    value: api.value,
    category: api.category,
    icon: api.icon ? mapMedia(api.icon) : null,
  };
};

/**
 * Map API media entry into the domain model.
 *
 * @param api Raw API media entry.
 * @returns Normalized media entry.
 */
const mapMedia = (api: ApiMedia): MediaImage => {
  return {
    id: api.id,
    name: api.name,
    alternativeText: api.alternativeText ?? null,
    url: api.url ?? '',
    formats: api.formats ?? null,
  };
};

/**
 * Map API additional fee into the domain model.
 *
 * @param api Raw API additional fee entry.
 * @returns Normalized additional fee entry.
 */
const mapAdditionalFee = (api: ApiAdditionalFee): AdditionalFee => {
  return {
    id: api.id,
    text: api.text,
    priceLabel: api.priceLabel,
    type: api.type,
    price: api.price,
  };
};
