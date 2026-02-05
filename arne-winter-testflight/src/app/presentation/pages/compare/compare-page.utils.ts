import {HttpErrorResponse} from '@angular/common/http';

import type {CompareCategory, CompareEquipment, Vehicle} from '../../../domain/entities/vehicle';

/**
 * Default error message shown when no API message is available.
 */
const DEFAULT_ERROR_MESSAGE = 'Der Vergleich konnte nicht geladen werden. Bitte versuche es erneut.';
/**
 * Shared formatter for CHF price labels.
 */
const PRICE_FORMATTER = new Intl.NumberFormat('de-CH', {maximumFractionDigits: 0});
/**
 * Ordered set of category ids that should appear in the compare table.
 */
const CATEGORY_ORDER = ['technicalData', 'characteristics', 'exteriors'] as const;
/**
 * Allowed compare keys per category to match the reference layout.
 */
const CATEGORY_KEY_WHITELIST: Record<string, string[]> = {
  technicalData: ['maxSpeed', 'length', 'width', 'turning_radius'],
  characteristics: ['electric', 'range', 'charging_time'],
  exteriors: ['spotlight', 'glass_roof', 'vizor', 'bicolor', 'hubcaps_x', 'stripes'],
};

/**
 * UI state for the compare table request.
 */
export interface CompareListState {
  /** Current request status for the compare table. */
  status: 'loading' | 'success' | 'error';
  /** Loaded vehicles when the request succeeds. */
  data: Vehicle[];
  /** Optional user-facing error message for failed requests. */
  errorMessage: string | null;
}

/**
 * Renderable cell for the comparison matrix.
 */
export interface CompareTableCell {
  /** Text to render when the comparison value is non-binary. */
  text: string | null;
  /** Whether a binary check mark should be shown. */
  isOk: boolean;
}

/**
 * Single row inside a comparison section.
 */
export interface CompareTableRow {
  /** Display label for the row. */
  label: string;
  /** Per-vehicle values for the row. */
  cells: CompareTableCell[];
}

/**
 * Group of comparison rows under a section heading.
 */
export interface CompareTableSection {
  /** Stable identifier for the section. */
  id: string;
  /** Section title shown in the left column. */
  title: string;
  /** Rows that belong to the section. */
  rows: CompareTableRow[];
}

/**
 * Header card model for the compare table.
 */
export interface CompareHeaderCard {
  /** Unique identifier for tracking and navigation. */
  id: number;
  /** Vehicle name displayed above the description. */
  title: string;
  /** Short descriptive text for the header card. */
  description: string;
  /** Absolute or public URL for the header image. */
  imageUrl: string;
  /** Alternative text for the header image. */
  imageAlt: string;
}

/**
 * Initial loading state before the API responds.
 */
export const LOADING_STATE: CompareListState = {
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
      const message = String((payload as { message?: unknown }).message ?? '').trim();
      if (message.length > 0) {
        return message;
      }
    }
  }

  return DEFAULT_ERROR_MESSAGE;
};

/**
 * Build an error state for the compare table.
 *
 * @param error Unknown error value from the data stream.
 * @returns Error state with a resolved message.
 */
export const buildErrorState = (error: unknown): CompareListState => {
  return {
    status: 'error',
    data: [],
    errorMessage: getErrorMessage(error),
  };
};

/**
 * Create the section containing purchase-related information.
 *
 * @param vehicles Loaded vehicle list.
 * @returns Section with a single price row.
 */
const buildPurchaseSection = (vehicles: Vehicle[]): CompareTableSection => {
  return {
    id: 'vehiclePurchase',
    title: 'Fahrzeugerwerb',
    rows: [
      {
        label: 'Online Kaufen',
        cells: vehicles.map((vehicle): CompareTableCell => ({
          text: formatVehiclePrice(vehicle),
          isOk: false,
        })),
      },
    ],
  };
};

/**
 * Format the purchase price label for a vehicle.
 *
 * @param vehicle Domain vehicle data.
 * @returns Formatted price label or null when no price is available.
 */
const formatVehiclePrice = (vehicle: Vehicle): string | null => {
  const price = vehicle.priceBuy ?? vehicle.priceLease;
  if (price === null || price === undefined) {
    return null;
  }

  return `ab CHF ${PRICE_FORMATTER.format(price)}.-`;
};

/**
 * Resolve the compare category for the given id.
 *
 * @param vehicles Loaded vehicles to search through.
 * @param categoryId Target category id.
 * @returns Matching category or null when missing.
 */
const findCategory = (vehicles: Vehicle[], categoryId: string): CompareCategory | null => {
  for (const vehicle of vehicles) {
    const category = vehicle.compareCategories.find((item) => item.categoryId === categoryId);
    if (category) {
      return category;
    }
  }
  return null;
};

/**
 * Create the comparison sections based on the loaded vehicles.
 *
 * @param vehicles Loaded vehicle list.
 * @returns Ordered list of comparison sections.
 */
export const buildCompareSections = (vehicles: Vehicle[]): CompareTableSection[] => {
  if (vehicles.length === 0) {
    return [];
  }

  const sections: CompareTableSection[] = [buildPurchaseSection(vehicles)];

  for (const categoryId of CATEGORY_ORDER) {
    const category = findCategory(vehicles, categoryId);
    if (!category) {
      continue;
    }

    const allowedKeys = CATEGORY_KEY_WHITELIST[categoryId];
    const compareKeys = allowedKeys
      ? category.compareKeys.filter((key) => allowedKeys.includes(key.key))
      : category.compareKeys;

    const rows = compareKeys.map((key): CompareTableRow => ({
      label: resolveEquipmentLabel(vehicles, key.key) ?? key.key,
      cells: vehicles.map((vehicle) => mapEquipmentCell(vehicle, key.key)),
    }));

    sections.push({
      id: categoryId,
      title: category.label,
      rows,
    });
  }

  return sections;
};

/**
 * Build header cards for the compare table.
 *
 * @param vehicles Loaded vehicle list.
 * @returns Header card data for each vehicle.
 */
export const buildCompareHeaderCards = (vehicles: Vehicle[]): CompareHeaderCard[] => {
  return vehicles.map((vehicle): CompareHeaderCard => {
    const image = resolveHeaderImage(vehicle);
    return {
      id: vehicle.id,
      title: vehicle.modelText,
      description: resolveHeaderDescription(vehicle),
      imageUrl: image?.url ?? '',
      imageAlt: image?.alternativeText ?? vehicle.modelText,
    };
  });
};

/**
 * Resolve the label for a compare equipment key.
 *
 * @param vehicles Loaded vehicles to search through.
 * @param key Compare equipment key.
 * @returns First matching label or null when missing.
 */
const resolveEquipmentLabel = (vehicles: Vehicle[], key: string): string | null => {
  for (const vehicle of vehicles) {
    const equipment = vehicle.compareEquipments.find((item) => item.key === key);
    if (equipment?.label) {
      return equipment.label;
    }
  }
  return null;
};

/**
 * Map a vehicle's equipment value into a compare cell.
 *
 * @param vehicle Domain vehicle data.
 * @param key Compare key to look up.
 * @returns Cell data for the table.
 */
const mapEquipmentCell = (vehicle: Vehicle, key: string): CompareTableCell => {
  const equipment = vehicle.compareEquipments.find((item) => item.key === key);
  if (!equipment) {
    return { text: null, isOk: false };
  }

  return resolveEquipmentCell(equipment);
};

/**
 * Normalize a compare equipment entry into cell output.
 *
 * @param equipment Compare equipment data.
 * @returns Normalized compare cell.
 */
const resolveEquipmentCell = (equipment: CompareEquipment): CompareTableCell => {
  if (equipment.isBinary) {
    const isOk = Boolean(equipment.isBinaryValue);
    return { text: isOk ? 'OK' : null, isOk };
  }

  return { text: equipment.value ?? null, isOk: false };
};

/**
 * Resolve a marketing image for the compare header card.
 *
 * @param vehicle Domain vehicle data.
 * @returns Primary media entry or null when missing.
 */
const resolveHeaderImage = (vehicle: Vehicle): Vehicle['imagesMain'][number] | null => {
  const [primary] = vehicle.imagesMain;
  if (primary) {
    return primary;
  }

  const [fallback] = vehicle.images;
  return fallback ?? null;
};

/**
 * Resolve a short description line for the compare header card.
 *
 * @param vehicle Domain vehicle data.
 * @returns Single-line description string.
 */
const resolveHeaderDescription = (vehicle: Vehicle): string => {
  const source = vehicle.specialDescription || vehicle.description || '';
  const [firstLine] = source.split(/\r?\n/);
  return (firstLine ?? '').trim();
};
