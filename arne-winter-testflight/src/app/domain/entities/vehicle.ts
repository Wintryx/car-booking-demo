/**
 * Domain model representing a vehicle in the storefront.
 *
 * This is the normalized shape used across the application and UI layers,
 * independent from the raw API payload.
 */
export interface Vehicle {
  id: number;
  /** Sorting index used to order vehicles in list views. */
  sorting: number | null;
  /** True when at least one variant provides 360-degree imagery. */
  hasThreeSixty: boolean;
  modelText: string;
  modelCode: string | null;
  description: string;
  specialDescription: string | null;
  priceBuy: number | null;
  priceLease: number | null;
  compareCategories: CompareCategory[];
  compareEquipments: CompareEquipment[];
  badges: Badge[];
  images: MediaImage[];
  imagesMain: MediaImage[];
  additionalFees: AdditionalFee[];
  onlineSalesUrl: string | null;
}

/**
 * Group of comparison keys under a single heading.
 *
 * Example: "Technical Data" with keys such as maxSpeed, length, width.
 */
export interface CompareCategory {
  id: number;
  /** Optional sorting index for category ordering. */
  sorting: number | null;
  categoryId: string;
  label: string;
  compareKeys: CompareKey[];
}

/**
 * Key reference that links a compare category to equipment values of a vehicle.
 */
export interface CompareKey {
  id: number;
  key: string;
  /** Optional sorting index for key ordering within a category. */
  sorting: number | null;
}

/**
 * Comparable equipment entry for a vehicle.
 *
 * When `isBinary` is true, the UI should display a check/OK based on `isBinaryValue`.
 */
export interface CompareEquipment {
  id: number;
  label: string;
  value: string | null;
  isBinary: boolean;
  key: string;
  isBinaryValue: boolean | null;
}

/**
 * Marketing badge rendered on vehicle cards (e.g., battery, speed).
 */
export interface Badge {
  id: number;
  value: string;
  category: string;
  icon: MediaImage | null;
}

/**
 * Media metadata for vehicle visuals and icons.
 *
 * Responsive variants are provided via `formats` when available.
 */
export interface MediaImage {
  id: number;
  name: string;
  alternativeText: string | null;
  url: string;
  formats: MediaFormats | null;
}

/**
 * Collection of responsive image variants keyed by size.
 */
export interface MediaFormats {
  thumbnail?: MediaFormat;
  small?: MediaFormat;
  medium?: MediaFormat;
  large?: MediaFormat;
}

/**
 * Single responsive image variant metadata.
 */
export interface MediaFormat {
  url: string;
  width: number;
  height: number;
}

/**
 * Additional fee line item applied during checkout (e.g., delivery fee).
 */
export interface AdditionalFee {
  id: number;
  text: string;
  priceLabel: string;
  type: string;
  price: number;
}
