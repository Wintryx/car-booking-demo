/**
 * Shared formatter for price labels.
 */
const PRICE_FORMATTER = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});

/**
 * Format a price using German locale rules.
 *
 * @param value Price value.
 * @returns Formatted price number string.
 */
export const formatPrice = (value: number): string => {
  return PRICE_FORMATTER.format(value);
};
