/**
 * Extract the first line from a text block.
 *
 * @param text Input text or nullish value.
 * @returns Trimmed first line or empty string.
 */
export const getFirstLine = (text: string | null | undefined): string => {
  if (!text) {
    return '';
  }

  const [firstLine] = text.split(/\r?\n/);
  return (firstLine ?? '').trim();
};
