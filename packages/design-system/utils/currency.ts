
/**
 * Currency formatting utilities with INR as default
 */

export interface CurrencyFormatOptions {
  /**
   * Currency code (default: 'INR')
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
 * formatCurrency(1200000) // "INR 12 L"
 * formatCurrency(15000000) // "INR 1.5 Cr"
 * formatCurrency(50000, { useShortForm: false }) // "INR 50,000"
 * formatCurrency(null) // "INR 0"
 * formatCurrency(undefined) // "INR 0"
 * ```
 */
export function formatCurrency(
  amount: number | null | string | undefined, 
  options: CurrencyFormatOptions = {}
): string {
  const {
    currency = '₹',
    showSymbol = true,
    useShortForm = true,
    decimals
  } = options;

  // Handle null/undefined amounts
  if (typeof amount === 'string') {
    amount = Number(amount);
  }
  const safeAmount = amount ?? 0;
  const prefix = showSymbol ? `${currency} ` : '';

  if (!useShortForm) {
    return `${prefix}${safeAmount.toLocaleString('en-IN', {
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 2
    })}`;
  }

  // Short form formatting for INR (Indian number system)
  if (safeAmount >= 10000000) { // 1 Crore
    const crores = safeAmount / 10000000;
    const decimalPlaces = decimals ?? (crores % 1 === 0 ? 0 : 1);
    return `${prefix}${crores.toFixed(decimalPlaces)} Cr`;
  } else if (safeAmount >= 100000) { // 1 Lakh
    const lakhs = safeAmount / 100000;
    const decimalPlaces = decimals ?? (lakhs % 1 === 0 ? 0 : 1);
    return `${prefix}${lakhs.toFixed(decimalPlaces)} L`;
  } else if (safeAmount >= 1000) { // 1 Thousand
    const thousands = safeAmount / 1000;
    const decimalPlaces = decimals ?? (thousands % 1 === 0 ? 0 : 1);
    return `${prefix}${thousands.toFixed(decimalPlaces)}K`;
  } else {
    return `${prefix}${safeAmount.toLocaleString('en-IN')}`;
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