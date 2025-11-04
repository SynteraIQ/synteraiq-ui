/**
 * ❌ DEPRECATED - DO NOT USE
 *
 * This file has been REMOVED from the design system exports.
 * Client-side currency formatting causes rounding errors and data corruption.
 *
 * ✅ CORRECT APPROACH:
 * Backend must provide pre-formatted display values with _display suffix:
 * - amount_display: "₹12.50 Cr"
 * - total_display: "₹1.25 L"
 * - Frontend displays these directly, NO client-side formatting
 *
 * ❌ DO NOT:
 * - Import formatCurrency, formatCurrencyDetailed, formatCurrencyCompact
 * - Use toFixed(), toLocaleString() for currency
 * - Convert Cr/L/K with client-side math
 *
 * Any imports from this file will break after design system rebuild.
 */

/**
 * Currency formatting utilities with INR as default
 * @deprecated Use backend _display fields instead
 */

export interface CurrencyFormatOptions {
  /**
   * Use short form for large amounts (default: true)
   * e.g., "12 Cr" instead of "1,20,00,000"
   */
  useShortForm?: boolean;
  /**
   * Number of decimal places to show (default: 0 for short form, 2 for full)
   */
  decimals?: number;
}

/**
 * Formats a number as currency with appropriate scaling
 * 
 * @param amount - The amount to format (can be null/undefined)
 * @param options - Formatting options
 * @returns Formatted currency string
 * 
 * @example
 * ```ts
 * formatCurrency(1200000) // "12 L"
 * formatCurrency(15000000) // "1.5 Cr"
 * formatCurrency(50000, { useShortForm: false }) // "50,000"
 * formatCurrency(null) // "0"
 * formatCurrency(undefined) // "0"
 * ```
 */
export function formatCurrency(
  amount: number | null | string | undefined, 
  options: CurrencyFormatOptions = {}
): string {
  const {
    useShortForm = true,
    decimals
  } = options;

  // Handle null/undefined amounts
  if (typeof amount === 'string') {
    amount = Number(amount);
  }
  const safeAmount = amount ?? 0;

  if (!useShortForm) {
    return safeAmount.toLocaleString('en-IN', {
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 2
    });
  }

  // Short form formatting - Backend sends values in LACS
  // So we don't need to divide by 100000 for lacs
  if (safeAmount >= 100) { // 100 lacs = 1 Crore
    const crores = safeAmount / 100;
    const decimalPlaces = decimals ?? (crores % 1 === 0 ? 0 : 1);
    return `${crores.toFixed(decimalPlaces)} Cr`;
  } else {
    // All values are already in lacs, just display with L suffix
    // Always show 2 decimal places for lacs to handle values like 0.50 L
    const decimalPlaces = decimals ?? 2;
    return `${safeAmount.toFixed(decimalPlaces)} L`;
  }
}

/**
 * Formats currency for display in tables or compact spaces
 * Uses short form with smart decimal handling
 */
export function formatCurrencyCompact(amount: number | null | undefined): string {
  const safeAmount = amount ?? 0;
  // For values less than 1 lacs, show 2 decimals to display 0.xx L
  // For values >= 1 lacs, show no decimals for compactness
  const decimals = safeAmount < 1 ? 2 : 0;
  return formatCurrency(amount, { 
    useShortForm: true, 
    decimals
  });
}

/**
 * Formats currency for detailed views with full precision
 * Shows full amount with proper formatting
 */
export function formatCurrencyDetailed(amount: number | null | undefined): string {
  return formatCurrency(amount, { 
    useShortForm: false, 
    decimals: 2 
  });
}

/**
 * Parses a formatted currency string back to a number
 * Handles common currency formats (USD and INR)
 * 
 * @param currencyString - The formatted currency string
 * @returns The numeric value
 * 
 * @example
 * ```ts
 * parseCurrency("INR 12 L") // 1200000
 * parseCurrency("1.5 Cr") // 15000000
 * parseCurrency("50K") // 50000
 * parseCurrency("USD 1.2M") // 1200000 (USD format)
 * ```
 */
export function parseCurrency(currencyString: string): number {
  if (!currencyString) return 0;
  
  // Remove currency codes first (INR, USD, etc.) but preserve the rest
  const withoutCurrency = currencyString.replace(/^(INR|USD|EUR|GBP)\s+/i, '').trim();
  
  // Extract number and unit - more flexible pattern
  const match = withoutCurrency.match(/^([\d.,]+)\s*([A-Za-z]*)/);
  if (!match) return 0;
  
  const numStr = match[1].replace(/,/g, '');
  const unit = match[2].toLowerCase();
  const baseNumber = parseFloat(numStr);
  
  if (isNaN(baseNumber)) return 0;
  
  // Apply multipliers based on unit (supports both USD and INR formats)
  if (unit.includes('b') || unit.includes('billion')) {
    return baseNumber * 1000000000;
  } else if (unit.includes('m') || unit.includes('million')) {
    return baseNumber * 1000000;
  } else if (unit.includes('cr') || unit.includes('crore')) {
    return baseNumber * 10000000; // INR format
  } else if (unit.includes('l') && (unit.includes('lac') || unit.includes('lakh') || unit === 'l')) {
    return baseNumber * 100000; // INR format - handles "L", "Lac", "Lakh"
  } else if (unit.includes('k') || unit.includes('thousand')) {
    return baseNumber * 1000;
  }
  
  return baseNumber;
}