/**
 * Currency formatting utilities with USD as default
 */

export interface CurrencyFormatOptions {
  /**
   * Currency code (default: 'USD')
   */
  currency?: string;
  /**
   * Show currency symbol (default: true)
   */
  showSymbol?: boolean;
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
 * formatCurrency(1200000) // "USD 1.2M"
 * formatCurrency(15000000) // "USD 15M"
 * formatCurrency(50000, { useShortForm: false }) // "USD 50,000"
 * formatCurrency(null) // "USD 0"
 * formatCurrency(undefined) // "USD 0"
 * ```
 */
export function formatCurrency(
  amount: number | null | undefined, 
  options: CurrencyFormatOptions = {}
): string {
  const {
    currency = 'USD',
    showSymbol = true,
    useShortForm = true,
    decimals
  } = options;

  // Handle null/undefined amounts
  const safeAmount = amount ?? 0;
  const prefix = showSymbol ? `${currency} ` : '';

  if (!useShortForm) {
    return `${prefix}${safeAmount.toLocaleString('en-US', {
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 2
    })}`;
  }

  // Short form formatting for USD
  if (safeAmount >= 1000000000) { // 1 Billion
    const billions = safeAmount / 1000000000;
    const decimalPlaces = decimals ?? (billions % 1 === 0 ? 0 : 1);
    return `${prefix}${billions.toFixed(decimalPlaces)}B`;
  } else if (safeAmount >= 1000000) { // 1 Million
    const millions = safeAmount / 1000000;
    const decimalPlaces = decimals ?? (millions % 1 === 0 ? 0 : 1);
    return `${prefix}${millions.toFixed(decimalPlaces)}M`;
  } else if (safeAmount >= 1000) { // 1 Thousand
    const thousands = safeAmount / 1000;
    const decimalPlaces = decimals ?? (thousands % 1 === 0 ? 0 : 1);
    return `${prefix}${thousands.toFixed(decimalPlaces)}K`;
  } else {
    return `${prefix}${safeAmount.toLocaleString('en-US')}`;
  }
}

/**
 * Formats currency for display in tables or compact spaces
 * Always uses short form without decimals
 */
export function formatCurrencyCompact(amount: number | null | undefined): string {
  return formatCurrency(amount, { 
    useShortForm: true, 
    decimals: 0 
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
 * parseCurrency("USD 1.2M") // 1200000
 * parseCurrency("15M") // 15000000
 * parseCurrency("50K") // 50000
 * parseCurrency("INR 12 Lacs") // 1200000 (INR format)
 * ```
 */
export function parseCurrency(currencyString: string): number {
  if (!currencyString) return 0;
  
  // Remove currency symbols and whitespace
  const cleaned = currencyString.replace(/[^\d.,\sKkLlCcRrAaGgMmBbSs]/g, '').trim();
  
  // Extract number and unit
  const match = cleaned.match(/^([\d.,]+)\s*([A-Za-z]*)/);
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
  } else if (unit.includes('lac') || unit.includes('lakh')) {
    return baseNumber * 100000; // INR format
  } else if (unit.includes('k') || unit.includes('thousand')) {
    return baseNumber * 1000;
  }
  
  return baseNumber;
}