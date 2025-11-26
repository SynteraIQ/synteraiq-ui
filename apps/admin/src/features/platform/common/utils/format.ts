/**
 * Format Utilities
 *
 * Formatting helpers for currency, numbers, dates, etc.
 */

export interface CurrencyFormatOptions {
  currency?: string;        // Currency code (default: 'INR')
  currencySymbol?: string;  // Currency symbol (default: '₹')
  locale?: string;          // Locale for formatting (default: 'en-IN')
}

/**
 * Format currency with dynamic currency support
 *
 * @param amount - Amount to format
 * @param options - Currency formatting options
 * @returns Formatted currency string
 *
 * @example
 * formatCurrency(1000000) // "₹10,00,000" (INR default)
 * formatCurrency(1000000, { currency: 'USD', locale: 'en-US' }) // "$1,000,000"
 */
export const formatCurrency = (
  amount: number,
  options: CurrencyFormatOptions = {}
): string => {
  const {
    currency = 'INR',
    locale = 'en-IN',
  } = options;

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Number format configurations matching backend
const NUMBER_FORMATS = {
  indian: {
    units: [
      { threshold: 10000000, divisor: 10000000, suffix: 'Cr' },
      { threshold: 100000, divisor: 100000, suffix: 'L' },
      { threshold: 1000, divisor: 1000, suffix: 'K' },
      { threshold: 0, divisor: 1, suffix: '' },
    ],
  },
  // Lakhs format - when values are already in Lakhs unit, just append 'L'
  lakhs: {
    units: [
      { threshold: 0, divisor: 1, suffix: 'L' }, // Always show in Lakhs
    ],
  },
  international: {
    units: [
      { threshold: 1000000000, divisor: 1000000000, suffix: 'B' },
      { threshold: 1000000, divisor: 1000000, suffix: 'M' },
      { threshold: 1000, divisor: 1000, suffix: 'K' },
      { threshold: 0, divisor: 1, suffix: '' },
    ],
  },
  absolute: {
    units: [
      { threshold: 0, divisor: 1, suffix: '' }, // Always show absolute
    ],
  },
} as const;

export type NumberFormat = keyof typeof NUMBER_FORMATS;

/**
 * Format numbers with appropriate units based on number format configuration
 *
 * @param num - Number to format
 * @param numberFormat - Format type ('indian', 'international', 'absolute')
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted string with unit (e.g., "50L", "5Cr", "50,000")
 *
 * @example
 * formatNumberWithUnits(5000000, 'indian') // "50L"
 * formatNumberWithUnits(10000000, 'indian') // "1Cr"
 * formatNumberWithUnits(50000, 'absolute') // "50,000"
 * formatNumberWithUnits(5000000, 'international') // "5M"
 */
export const formatNumberWithUnits = (
  num: number,
  numberFormat: NumberFormat = 'indian',
  decimals: number = 2
): string => {
  const config = NUMBER_FORMATS[numberFormat];

  for (const unit of config.units) {
    if (Math.abs(num) >= unit.threshold) {
      const value = num / unit.divisor;

      if (unit.suffix) {
        return `${value.toFixed(decimals)} ${unit.suffix}`;
      } else {
        // Show absolute value with commas
        return num.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        });
      }
    }
  }

  return num.toFixed(decimals);
};

/**
 * Format large numbers with Indian numbering system (Lakh, Crore)
 * @deprecated Use formatNumberWithUnits() with numberFormat parameter instead
 */
export const formatIndianNumber = (num: number): string => {
  return formatNumberWithUnits(num, 'indian', 2);
};

/**
 * Format percentage
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Format file size
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

