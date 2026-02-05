/**
 * Shared formatter for CHF price labels.
 */
const PRICE_FORMATTER = new Intl.NumberFormat('de-CH', { maximumFractionDigits: 0 });

/**
 * Format a CHF price using Swiss locale rules.
 *
 * @param value Price value in CHF.
 * @returns Formatted CHF number string.
 */
export const formatChfPrice = (value: number): string => {
  return PRICE_FORMATTER.format(value);
};
