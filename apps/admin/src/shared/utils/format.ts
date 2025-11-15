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

/**
 * Format large numbers with Indian numbering system (Lakh, Crore)
 */
export const formatIndianNumber = (num: number): string => {
  if (num >= 10000000) {
    return `${(num / 10000000).toFixed(2)} Cr`;
  } else if (num >= 100000) {
    return `${(num / 100000).toFixed(2)} L`;
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(2)} K`;
  }
  return num.toString();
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

