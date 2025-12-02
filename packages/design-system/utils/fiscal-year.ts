/**
 * Fiscal Year Utilities
 *
 * IMPORTANT: These utilities are primarily for FORMATTING and FALLBACK purposes only.
 * The current fiscal year should ALWAYS come from the backend API metadata endpoint.
 *
 * Usage:
 * - formatFiscalYear() - for display formatting
 * - formatFiscalYearExtended() - for extended display formatting
 * - getCurrentFiscalYear() - ONLY as a last-resort fallback when backend data is unavailable
 *
 * Centralized fiscal year determination for the CapEx system.
 * Indian fiscal year runs from April 1 to March 31.
 *
 * Standard format: FY2026 (not "FY 2025-26" or "2025-26")
 *
 * Example:
 * - If current date is January 15, 2025 -> Fiscal Year is 2025 (FY2025)
 * - If current date is May 15, 2025 -> Fiscal Year is 2026 (FY2026)
 * - April 1, 2025 starts FY2026
 */

/**
 * Get the current fiscal year based on Indian fiscal year (April to March).
 *
 * WARNING: This should ONLY be used as a fallback when backend metadata is unavailable.
 * Always prefer: aopMetadata?.current_fiscal_year || getCurrentFiscalYear()
 *
 * Indian fiscal year runs from April 1 to March 31.
 * - If month >= April (index 3), fiscal year = calendar year + 1
 * - If month < April, fiscal year = calendar year
 *
 * @param date - Optional date to calculate fiscal year for. Defaults to now.
 * @returns Current fiscal year number (e.g., 2026 for FY2026)
 *
 * @example
 * // INCORRECT - Don't do this:
 * const fy = getCurrentFiscalYear();
 *
 * // CORRECT - Do this instead:
 * const fy = aopMetadata?.current_fiscal_year || getCurrentFiscalYear();
 *
 * @example
 * getCurrentFiscalYear(new Date('2025-01-15')) // January 2025 -> 2025
 * getCurrentFiscalYear(new Date('2025-05-15')) // May 2025 -> 2026
 * getCurrentFiscalYear(new Date('2025-04-01')) // April 1, 2025 -> 2026
 */
export function getCurrentFiscalYear(date?: Date): number {
  const d = date ?? new Date();
  const year = d.getFullYear();
  const month = d.getMonth(); // 0-indexed (0 = January, 3 = April)

  // Indian fiscal year: April (month index 3) to March (month index 2)
  // If month >= April (3), fiscal year is next calendar year
  if (month >= 3) {
    return year + 1;
  }
  return year;
}

/**
 * Format a fiscal year number to standard display format.
 *
 * @param fiscalYear - Fiscal year number (e.g., 2026)
 * @returns Formatted string (e.g., "FY2026")
 *
 * @example
 * formatFiscalYear(2026) // "FY2026"
 * formatFiscalYear(2025) // "FY2025"
 */
export function formatFiscalYear(fiscalYear: number | string | null | undefined): string {
  if (fiscalYear === null || fiscalYear === undefined) {
    return '-';
  }

  const year = typeof fiscalYear === 'string' ? parseInt(fiscalYear, 10) : fiscalYear;
  if (isNaN(year)) {
    return '-';
  }

  return `FY${year}`;
}

/**
 * Format a fiscal year to extended display format (e.g., "FY2025-26").
 * Use this when more context is needed about the fiscal year range.
 *
 * @param fiscalYear - Fiscal year number (e.g., 2026)
 * @returns Extended format string (e.g., "FY2025-26")
 *
 * @example
 * formatFiscalYearExtended(2026) // "FY2025-26"
 * formatFiscalYearExtended(2025) // "FY2024-25"
 */
export function formatFiscalYearExtended(fiscalYear: number | string | null | undefined): string {
  if (fiscalYear === null || fiscalYear === undefined) {
    return '-';
  }

  const year = typeof fiscalYear === 'string' ? parseInt(fiscalYear, 10) : fiscalYear;
  if (isNaN(year)) {
    return '-';
  }

  const prevYear = year - 1;
  const shortCurrent = String(year).slice(-2);
  return `FY${prevYear}-${shortCurrent}`;
}

/**
 * Get the start and end dates for a fiscal year.
 *
 * @param fiscalYear - Fiscal year (e.g., 2026 for FY2026 which is Apr 2025 - Mar 2026)
 * @returns Object with start and end dates
 *
 * @example
 * getFiscalYearRange(2026)
 * // { start: Date('2025-04-01'), end: Date('2026-03-31') }
 */
export function getFiscalYearRange(fiscalYear: number): { start: Date; end: Date } {
  // Fiscal year 2026 = April 1, 2025 to March 31, 2026
  const start = new Date(fiscalYear - 1, 3, 1); // April 1 of previous year
  const end = new Date(fiscalYear, 2, 31); // March 31 of fiscal year
  return { start, end };
}

/**
 * Check if a given fiscal year is the current fiscal year.
 *
 * @param fiscalYear - Fiscal year to check
 * @param date - Optional date to check against. Defaults to now.
 * @returns True if fiscalYear matches current fiscal year
 */
export function isCurrentFiscalYear(fiscalYear: number, date?: Date): boolean {
  return fiscalYear === getCurrentFiscalYear(date);
}

/**
 * Parse a fiscal year string (e.g., "FY2026", "2026", "FY2025-26") to a number.
 *
 * @param value - String to parse
 * @returns Fiscal year number or null if invalid
 *
 * @example
 * parseFiscalYear("FY2026") // 2026
 * parseFiscalYear("2026") // 2026
 * parseFiscalYear("FY2025-26") // 2026
 */
export function parseFiscalYear(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();

  // Handle "FY2025-26" format - extract the end year
  const extendedMatch = trimmed.match(/^FY?(\d{4})-(\d{2})$/i);
  if (extendedMatch) {
    const startYear = parseInt(extendedMatch[1], 10);
    return startYear + 1; // FY2025-26 -> 2026
  }

  // Handle "FY2026" or "2026" format
  const simpleMatch = trimmed.match(/^FY?(\d{4})$/i);
  if (simpleMatch) {
    return parseInt(simpleMatch[1], 10);
  }

  return null;
}

/**
 * Generate an array of fiscal years for a dropdown/selector.
 *
 * @param count - Number of years to generate (default: 5)
 * @param startFrom - Starting fiscal year (default: current - 1)
 * @returns Array of fiscal year numbers
 *
 * @example
 * generateFiscalYearOptions(5) // [2025, 2026, 2027, 2028, 2029] (if current is 2026)
 */
export function generateFiscalYearOptions(count: number = 5, startFrom?: number): number[] {
  const currentFY = getCurrentFiscalYear();
  const start = startFrom ?? currentFY - 1;
  return Array.from({ length: count }, (_, i) => start + i);
}
