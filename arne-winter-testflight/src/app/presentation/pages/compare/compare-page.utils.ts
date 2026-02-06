import type {CompareEquipment, Vehicle} from '@domain';
import {formatChfPrice, getFirstLine} from '@shared';
import {COMPARE_KEY_LABEL_FALLBACK} from './compare-labels';

const SORT_FALLBACK = Number.MAX_SAFE_INTEGER;

/**
 * Aggregated category metadata across vehicles.
 */
interface CategoryBucket {
  categoryId: string;
  label: string;
  sorting: number | null;
  keys: Map<string, KeyBucket>;
}

/**
 * Aggregated compare key metadata across vehicles.
 */
interface KeyBucket {
  key: string;
  sorting: number | null;
}

/**
 * Lookup map of vehicle ids to their equipment entries keyed by compare key.
 */
type EquipmentLookup = Map<number, Map<string, CompareEquipment>>;

/**
 * Renderable cell for the comparison matrix.
 */
export interface CompareTableCell {
  /** Text to render when the comparison value is non-binary. */
  text: string | null;
  /** Whether a binary check mark should be shown. */
  isOk: boolean;
  /** True when the equipment exists for at least one vehicle. */
  isPresent: boolean;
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
          isPresent: true,
        })),
      },
    ],
  };
};

/**
 * Normalize a category identifier for consistent matching.
 *
 * @param value Raw category identifier.
 * @returns Normalized category id.
 */
const normalizeCategoryId = (value: string): string => value.trim();

/**
 * Normalize a compare key for consistent matching.
 *
 * @param value Raw key value.
 * @returns Normalized key string.
 */
const normalizeKey = (value: string): string => value.trim();

/**
 * Build a lookup table for equipment values per vehicle.
 *
 * @param vehicles Loaded vehicle list.
 * @returns Map of vehicle ids to keyed equipment entries.
 */
const buildEquipmentLookup = (vehicles: Vehicle[]): EquipmentLookup => {
  const lookup: EquipmentLookup = new Map();

  for (const vehicle of vehicles) {
    const equipmentMap = new Map<string, CompareEquipment>();
    for (const equipment of vehicle.compareEquipments) {
      const key = normalizeKey(equipment.key);
      if (!equipmentMap.has(key)) {
        equipmentMap.set(key, equipment);
      }
    }
    lookup.set(vehicle.id, equipmentMap);
  }

  return lookup;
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
    return '-';
  }

  return `ab CHF ${formatChfPrice(price)}.-`;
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

  const equipmentLookup = buildEquipmentLookup(vehicles);
  const sections: CompareTableSection[] = [buildPurchaseSection(vehicles)];
  const categoryBuckets = buildCategoryBuckets(vehicles);
  const orderedCategories = sortCategoryBuckets(categoryBuckets, vehicles);

  for (const category of orderedCategories) {
    const keyBuckets = sortKeyBuckets(category, vehicles);
    const rows = keyBuckets.map((bucket): CompareTableRow => ({
      label: resolveEquipmentLabel(vehicles, bucket.key, equipmentLookup),
      cells: vehicles.map((vehicle) => mapEquipmentCell(vehicle, bucket.key, equipmentLookup)),
    }));

    const filteredRows = rows.filter((row) => row.cells.some((cell) => cell.isPresent));
    if (filteredRows.length === 0) {
      continue;
    }

    sections.push({
      id: category.categoryId,
      title: category.label,
      rows: filteredRows,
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
 * @param equipmentLookup Lookup map for equipment entries.
 * @returns Resolved label string.
 */
const resolveEquipmentLabel = (
  vehicles: Vehicle[],
  key: string,
  equipmentLookup: EquipmentLookup,
): string => {
  const normalizedKey = normalizeKey(key);

  for (const vehicle of vehicles) {
    const equipment = equipmentLookup.get(vehicle.id)?.get(normalizedKey);
    if (equipment?.label) {
      return equipment.label;
    }
  }

  return COMPARE_KEY_LABEL_FALLBACK[normalizedKey] ?? humanizeKey(normalizedKey);
};

/**
 * Map a vehicle's equipment value into a compare cell.
 *
 * @param vehicle Domain vehicle data.
 * @param key Compare key to look up.
 * @param equipmentLookup Lookup map for equipment entries.
 * @returns Cell data for the table.
 */
const mapEquipmentCell = (
  vehicle: Vehicle,
  key: string,
  equipmentLookup: EquipmentLookup,
): CompareTableCell => {
  const normalizedKey = normalizeKey(key);
  const equipment = equipmentLookup.get(vehicle.id)?.get(normalizedKey);
  if (!equipment) {
    return {text: null, isOk: false, isPresent: false};
  }

  return {
    ...resolveEquipmentCell(equipment),
    isPresent: true,
  };
};

/**
 * Normalize a compare equipment entry into cell output.
 *
 * @param equipment Compare equipment data.
 * @returns Normalized compare cell.
 */
const resolveEquipmentCell = (equipment: CompareEquipment): Omit<CompareTableCell, 'isPresent'> => {
  if (equipment.isBinary) {
    const isOk = Boolean(equipment.isBinaryValue);
    return {text: isOk ? 'OK' : null, isOk};
  }

  return {text: equipment.value ?? null, isOk: false};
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
  return getFirstLine(source);
};

/**
 * Create category buckets with merged keys across all vehicles.
 *
 * @param vehicles Loaded vehicle list.
 * @returns Map of category buckets keyed by categoryId.
 */
const buildCategoryBuckets = (vehicles: Vehicle[]): Map<string, CategoryBucket> => {
  const buckets = new Map<string, CategoryBucket>();

  for (const vehicle of vehicles) {
    for (const category of vehicle.compareCategories) {
      const normalizedCategoryId = normalizeCategoryId(category.categoryId);
      const bucket = buckets.get(normalizedCategoryId) ?? {
        categoryId: normalizedCategoryId,
        label: category.label,
        sorting: category.sorting ?? null,
        keys: new Map<string, KeyBucket>(),
      };

      if (!bucket.label && category.label) {
        bucket.label = category.label;
      }
      if (category.sorting !== null && category.sorting !== undefined) {
        bucket.sorting =
          bucket.sorting === null ? category.sorting : Math.min(bucket.sorting, category.sorting);
      }

      for (const key of category.compareKeys) {
        const normalizedKey = normalizeKey(key.key);
        const keyBucket = bucket.keys.get(normalizedKey) ?? {
          key: normalizedKey,
          sorting: key.sorting ?? null,
        };
        if (key.sorting !== null && key.sorting !== undefined) {
          keyBucket.sorting =
            keyBucket.sorting === null ? key.sorting : Math.min(keyBucket.sorting, key.sorting);
        }
        bucket.keys.set(normalizedKey, keyBucket);
      }

      buckets.set(normalizedCategoryId, bucket);
    }
  }

  return buckets;
};

/**
 * Resolve the category order from the first vehicle for fallback ordering.
 *
 * @param vehicles Loaded vehicle list.
 * @returns Map of categoryId to order index.
 */
const buildCategoryOrderMap = (vehicles: Vehicle[]): Map<string, number> => {
  const orderMap = new Map<string, number>();
  const first = vehicles[0];
  if (!first) {
    return orderMap;
  }

  first.compareCategories.forEach((category, index): void => {
    orderMap.set(normalizeCategoryId(category.categoryId), index);
  });

  return orderMap;
};

/**
 * Sort category buckets by sorting, then by first-vehicle order, then by label.
 *
 * @param buckets Category buckets map.
 * @param vehicles Loaded vehicle list.
 * @returns Ordered list of category buckets.
 */
const sortCategoryBuckets = (buckets: Map<string, CategoryBucket>, vehicles: Vehicle[]): CategoryBucket[] => {
  const orderMap = buildCategoryOrderMap(vehicles);
  const categories = Array.from(buckets.values());
  const hasSorting = categories.some((category) => category.sorting !== null && category.sorting !== undefined);

  categories.sort((left, right): number => {
    if (hasSorting) {
      const leftSort = left.sorting ?? SORT_FALLBACK;
      const rightSort = right.sorting ?? SORT_FALLBACK;
      if (leftSort !== rightSort) {
        return leftSort - rightSort;
      }
    }

    const leftOrder = orderMap.get(left.categoryId);
    const rightOrder = orderMap.get(right.categoryId);
    if (leftOrder !== undefined || rightOrder !== undefined) {
      return (leftOrder ?? SORT_FALLBACK) - (rightOrder ?? SORT_FALLBACK);
    }

    return left.label.localeCompare(right.label, 'de', {sensitivity: 'base'});
  });

  return categories;
};

/**
 * Resolve key order from the first vehicle category for fallback ordering.
 *
 * @param vehicles Loaded vehicle list.
 * @param categoryId Category to inspect.
 * @returns Map of key to order index.
 */
const buildKeyOrderMap = (vehicles: Vehicle[], categoryId: string): Map<string, number> => {
  const orderMap = new Map<string, number>();
  const first = vehicles[0];
  const category = first?.compareCategories.find(
    (item) => normalizeCategoryId(item.categoryId) === categoryId,
  );
  if (!category) {
    return orderMap;
  }

  category.compareKeys.forEach((key, index): void => {
    orderMap.set(normalizeKey(key.key), index);
  });

  return orderMap;
};

/**
 * Sort key buckets by sorting, then by first-vehicle order, then by key.
 *
 * @param category Category bucket.
 * @param vehicles Loaded vehicle list.
 * @returns Ordered list of key buckets.
 */
const sortKeyBuckets = (category: CategoryBucket, vehicles: Vehicle[]): KeyBucket[] => {
  const orderMap = buildKeyOrderMap(vehicles, category.categoryId);
  const keys = Array.from(category.keys.values());
  const hasSorting = keys.some((key) => key.sorting !== null && key.sorting !== undefined);

  keys.sort((left, right): number => {
    if (hasSorting) {
      const leftSort = left.sorting ?? SORT_FALLBACK;
      const rightSort = right.sorting ?? SORT_FALLBACK;
      if (leftSort !== rightSort) {
        return leftSort - rightSort;
      }
    }

    const leftOrder = orderMap.get(left.key);
    const rightOrder = orderMap.get(right.key);
    if (leftOrder !== undefined || rightOrder !== undefined) {
      return (leftOrder ?? SORT_FALLBACK) - (rightOrder ?? SORT_FALLBACK);
    }

    return left.key.localeCompare(right.key, 'de', {sensitivity: 'base'});
  });

  return keys;
};

/**
 * Humanize a key when no label is available.
 *
 * @param key Raw key value.
 * @returns Human-readable fallback label.
 */
const humanizeKey = (key: string): string => {
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

