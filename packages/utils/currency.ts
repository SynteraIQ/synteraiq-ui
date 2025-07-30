/**
 * Currency formatting utilities for Indian Rupee (INR) values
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
 * Formats a number as Indian Rupee currency with appropriate scaling
 * 
 * @param amount - The amount to format
 * @param options - Formatting options
 * @returns Formatted currency string
 * 
 * @example
 * ```ts
 * formatCurrency(1200000) // "INR 12 Lacs"
 * formatCurrency(15000000) // "INR 1.5 Cr"
 * formatCurrency(50000, { useShortForm: false }) // "INR 50,000"
 * formatCurrency(1234567, { showSymbol: false }) // "12 Lacs"
 * ```
 */
export function formatCurrency(
  amount: number, 
  options: CurrencyFormatOptions = {}
): string {
  const {
    currency = 'INR',
    showSymbol = true,
    useShortForm = true,
    decimals
  } = options;

  const prefix = showSymbol ? `${currency} ` : '';

  if (!useShortForm) {
    return `${prefix}${amount.toLocaleString('en-IN', {
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 2
    })}`;
  }

  // Short form formatting
  if (amount >= 10000000) { // 1 Crore
    const crores = amount / 10000000;
    const decimalPlaces = decimals ?? (crores % 1 === 0 ? 0 : 1);
    return `${prefix}${crores.toFixed(decimalPlaces)} Cr`;
  } else if (amount >= 100000) { // 1 Lakh
    const lakhs = amount / 100000;
    const decimalPlaces = decimals ?? (lakhs % 1 === 0 ? 0 : 1);
    return `${prefix}${lakhs.toFixed(decimalPlaces)} Lacs`;
  } else if (amount >= 1000) { // 1 Thousand
    const thousands = amount / 1000;
    const decimalPlaces = decimals ?? (thousands % 1 === 0 ? 0 : 1);
    return `${prefix}${thousands.toFixed(decimalPlaces)}K`;
  } else {
    return `${prefix}${amount.toLocaleString('en-IN')}`;
  }
}

/**
 * Formats currency for display in tables or compact spaces
 * Always uses short form without decimals
 */
export function formatCurrencyCompact(amount: number): string {
  return formatCurrency(amount, { 
    useShortForm: true, 
    decimals: 0 
  });
}

/**
 * Formats currency for detailed views with full precision
 * Shows full amount with proper Indian number formatting
 */
export function formatCurrencyDetailed(amount: number): string {
  return formatCurrency(amount, { 
    useShortForm: false, 
    decimals: 2 
  });
}

/**
 * Parses a formatted currency string back to a number
 * Handles common Indian currency formats
 * 
 * @param currencyString - The formatted currency string
 * @returns The numeric value
 * 
 * @example
 * ```ts
 * parseCurrency("INR 12 Lacs") // 1200000
 * parseCurrency("1.5 Cr") // 15000000
 * parseCurrency("50K") // 50000
 * ```
 */
export function parseCurrency(currencyString: string): number {
  // Remove currency symbols and whitespace
  const cleaned = currencyString.replace(/[^\d.,\sKkLlCcRrAaSs]/g, '').trim();
  
  // Extract number and unit
  const match = cleaned.match(/^([\d.,]+)\s*([KkLlCcRrAaSs]*)/);
  if (!match) return 0;
  
  const numStr = match[1].replace(/,/g, '');
  const unit = match[2].toLowerCase();
  const baseNumber = parseFloat(numStr);
  
  if (isNaN(baseNumber)) return 0;
  
  // Apply multipliers based on unit
  if (unit.includes('cr') || unit.includes('crore')) {
    return baseNumber * 10000000;
  } else if (unit.includes('lac') || unit.includes('lakh')) {
    return baseNumber * 100000;
  } else if (unit.includes('k') || unit.includes('thousand')) {
    return baseNumber * 1000;
  }
  
  return baseNumber;
}