/**
 * Generic API response envelope returned by the mock backend.
 *
 * @typeParam T Payload type for the response.
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

/**
 * Raw vehicle payload as delivered by the mock backend.
 *
 * Field names follow the JSON structure (including snake_case where used).
 */
export interface ApiVehicle {
  id: number;
  /** Sorting index for list ordering. */
  sorting?: number | null;
  modelText: string;
  modelCode?: string | null;
  description?: string | null;
  specialDescription?: string | null;
  priceBuy?: number | null;
  priceLease?: number | null;
  variant?: ApiVariant[];
  compare_categories?: ApiCompareCategory[];
  compare_equipments?: ApiCompareEquipment[];
  badges?: ApiBadge[];
  images?: ApiMedia[];
  imagesMain?: ApiMedia[];
  additional_fees?: ApiAdditionalFee[];
  onlineSalesUrl?: string | null;
}

/**
 * Variant entry that can include 360-degree imagery.
 */
export interface ApiVariant {
  /** Primary marketing images attached to the variant. */
  imagesMain?: ApiMedia[];
  /** Additional gallery images for the variant. */
  images?: ApiMedia[];
  /** Optional 360-degree image sequence. */
  imagesThreeSixty?: ApiMedia[];
}

/**
 * Compare category as delivered by the backend.
 */
export interface ApiCompareCategory {
  id: number;
  /** Optional sorting index for display order. */
  sorting?: number | null;
  categoryId: string;
  label: string;
  compareKeys: ApiCompareKey[];
}

/**
 * Compare key entry used to connect categories to equipment values.
 */
export interface ApiCompareKey {
  id: number;
  key: string;
  /** Optional sorting index for display order. */
  sorting?: number | null;
}

/**
 * Compare equipment entry used to render the comparison matrix.
 */
export interface ApiCompareEquipment {
  id: number;
  label: string;
  value: string | null;
  isBinary: boolean;
  key: string;
  isBinaryValue: boolean | null;
}

/**
 * Badge entry attached to a vehicle in the API response.
 */
export interface ApiBadge {
  id: number;
  value: string;
  category: string;
  icon?: ApiMedia | null;
}

/**
 * Media payload for images and icons returned by the API.
 */
export interface ApiMedia {
  id: number;
  name: string;
  alternativeText?: string | null;
  url?: string | null;
  formats?: ApiMediaFormats | null;
}

/**
 * Responsive media formats, when provided by the API.
 */
export interface ApiMediaFormats {
  thumbnail?: ApiMediaFormat;
  small?: ApiMediaFormat;
  medium?: ApiMediaFormat;
  large?: ApiMediaFormat;
}

/**
 * Single responsive format entry with dimensions and URL.
 */
export interface ApiMediaFormat {
  url: string;
  width: number;
  height: number;
}

/**
 * Additional fee line item returned by the API.
 */
export interface ApiAdditionalFee {
  id: number;
  text: string;
  priceLabel: string;
  type: string;
  price: number;
}
