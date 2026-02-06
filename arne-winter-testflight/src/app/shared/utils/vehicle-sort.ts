import type { Vehicle } from '@domain';

const SORT_FALLBACK = Number.MAX_SAFE_INTEGER;

/**
 * Sort vehicles by their backend-provided sorting index (ascending).
 *
 * @param vehicles Vehicle list to sort.
 * @returns New array sorted by sorting index.
 */
export const sortVehiclesBySorting = (vehicles: Vehicle[]): Vehicle[] => {
  return [...vehicles].sort((left, right): number => {
    const leftSort = left.sorting ?? SORT_FALLBACK;
    const rightSort = right.sorting ?? SORT_FALLBACK;
    return leftSort - rightSort;
  });
};
