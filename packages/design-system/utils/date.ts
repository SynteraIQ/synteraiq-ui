/**
 * ❌ DEPRECATED - DO NOT USE
 *
 * This file has been REMOVED from the design system exports.
 * Client-side date formatting can cause inconsistencies and timezone issues.
 *
 * ✅ CORRECT APPROACH:
 * Backend must provide pre-formatted display values with _display suffix:
 * - created_at_display: "Nov 3, 2025"
 * - submitted_at_display: "Oct 31, 2025, 2:30 PM"
 * - Frontend displays these directly, NO client-side formatting
 *
 * ❌ DO NOT:
 * - Import formatDate, formatDateTime, formatDateCompact
 * - Use toLocaleDateString(), toLocaleString()
 * - Parse and reformat dates client-side
 *
 * Any imports from this file will break after design system rebuild.
 */

/**
 * Date formatting utilities
 * @deprecated Use backend _display fields instead
 */

export interface DateFormatOptions {
  /**
   * Locale for formatting (default: 'en-US')
   */
  locale?: string;
  /**
   * Date style options
   */
  style?: 'short' | 'medium' | 'long' | 'full';
  /**
   * Include time in the output
   */
  includeTime?: boolean;
  /**
   * Custom format options
   */
  options?: Intl.DateTimeFormatOptions;
}

/**
 * Formats a date string or Date object for display
 * 
 * @param date - The date to format (string, Date, or null)
 * @param options - Formatting options
 * @returns Formatted date string or null if date is invalid
 * 
 * @example
 * ```ts
 * formatDate('2025-07-30T10:30:00Z') // "7/30/2025"
 * formatDate('2025-07-30T10:30:00Z', { style: 'medium' }) // "Jul 30, 2025"
 * formatDate('2025-07-30T10:30:00Z', { includeTime: true }) // "7/30/2025, 10:30 AM"
 * ```
 */
export function formatDate(
  date: string | Date | null | undefined, 
  options: DateFormatOptions = {}
): string | null {
  if (!date) return null;
  
  const {
    locale = 'en-US',
    style = 'short',
    includeTime = false,
    options: customOptions
  } = options;

  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    if (isNaN(dateObj.getTime())) {
      return null;
    }

    // Use custom options if provided
    if (customOptions) {
      return dateObj.toLocaleDateString(locale, customOptions);
    }

    // Predefined styles
    const formatOptions: Intl.DateTimeFormatOptions = {};
    
    switch (style) {
      case 'short':
        formatOptions.month = 'numeric';
        formatOptions.day = 'numeric';
        formatOptions.year = 'numeric';
        break;
      case 'medium':
        formatOptions.month = 'short';
        formatOptions.day = 'numeric';
        formatOptions.year = 'numeric';
        break;
      case 'long':
        formatOptions.month = 'long';
        formatOptions.day = 'numeric';
        formatOptions.year = 'numeric';
        break;
      case 'full':
        formatOptions.weekday = 'long';
        formatOptions.month = 'long';
        formatOptions.day = 'numeric';
        formatOptions.year = 'numeric';
        break;
    }

    if (includeTime) {
      formatOptions.hour = 'numeric';
      formatOptions.minute = '2-digit';
      formatOptions.hour12 = true;
    }

    return dateObj.toLocaleDateString(locale, formatOptions);
  } catch (error) {
    console.error('Error formatting date:', error);
    return null;
  }
}

/**
 * Formats a date for compact display (e.g., in tables or cards)
 */
export function formatDateCompact(date: string | Date | null | undefined): string | null {
  return formatDate(date, { style: 'short' });
}

/**
 * Formats a date with time for detailed views
 */
export function formatDateTime(date: string | Date | null | undefined): string | null {
  return formatDate(date, { style: 'medium', includeTime: true });
}

/**
 * Gets relative time string (e.g., "2 days ago", "in 3 hours")
 */
export function formatRelativeTime(date: string | Date | null | undefined): string | null {
  if (!date) return null;
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (Math.abs(diffDays) >= 1) {
      return diffDays > 0 ? `${diffDays} day${diffDays !== 1 ? 's' : ''} ago` : 
                           `in ${Math.abs(diffDays)} day${Math.abs(diffDays) !== 1 ? 's' : ''}`;
    } else if (Math.abs(diffHours) >= 1) {
      return diffHours > 0 ? `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago` : 
                            `in ${Math.abs(diffHours)} hour${Math.abs(diffHours) !== 1 ? 's' : ''}`;
    } else if (Math.abs(diffMinutes) >= 1) {
      return diffMinutes > 0 ? `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago` : 
                              `in ${Math.abs(diffMinutes)} minute${Math.abs(diffMinutes) !== 1 ? 's' : ''}`;
    } else {
      return 'just now';
    }
  } catch (error) {
    console.error('Error formatting relative time:', error);
    return null;
  }
}

/**
 * Calculates the number of days since a given date
 * 
 * @param date - The date to calculate from (string, Date, or null)
 * @returns Number of days since the date, or null if date is invalid
 * 
 * @example
 * ```ts
 * getDaysSince('2025-07-25') // 10 (if today is 2025-08-04)
 * getDaysSince('2025-08-05') // -1 (if today is 2025-08-04, future date)
 * ```
 */
export function getDaysSince(date: string | Date | null | undefined): number | null {
  if (!date) return null;
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    if (isNaN(dateObj.getTime())) {
      return null;
    }

    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch (error) {
    console.error('Error calculating days since date:', error);
    return null;
  }
}