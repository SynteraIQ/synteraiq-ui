/**
 * Date formatting utilities for locale-specific date display
 */

/** India Standard Time — used for consistent upload / audit timestamps in the admin UI */
const TIMEZONE_IST = 'Asia/Kolkata';

// Get user's locale from browser or default to India locale
const getUserLocale = (): string => {
  // You can also get this from user settings or environment variable
  // For now, defaulting to India locale
  return 'en-IN'; // India locale
  
  // Alternative: Use browser locale
  // return navigator.language || 'en-IN';
};

/**
 * Format date according to locale
 * @param date - Date string or Date object
 * @param options - Intl.DateTimeFormatOptions for customization
 * @returns Formatted date string
 */
export const formatDate = (
  date: string | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string => {
  if (!date) return '-';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check for invalid date
    if (isNaN(dateObj.getTime())) {
      return '-';
    }
    
    const locale = getUserLocale();
    
    // Default options for India: DD/MM/YYYY
    const defaultOptions: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      ...options
    };
    
    return dateObj.toLocaleDateString(locale, defaultOptions);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '-';
  }
};

/**
 * Format date with time according to locale
 * @param date - Date string or Date object
 * @param options - Intl.DateTimeFormatOptions for customization
 * @returns Formatted date and time string
 */
/**
 * Format date and time in India Standard Time (IST), independent of the browser's local timezone.
 * Prefer this when displaying server UTC/ISO timestamps to Indian users.
 */
export const formatDateTimeIST = (
  date: string | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string => {
  if (!date) return '-';

  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;

    if (isNaN(dateObj.getTime())) {
      return '-';
    }

    const locale = getUserLocale();
    const defaultOptions: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: TIMEZONE_IST,
      ...options,
    };

    return dateObj.toLocaleString(locale, defaultOptions);
  } catch (error) {
    console.error('Error formatting datetime in IST:', error);
    return '-';
  }
};

export const formatDateTime = (
  date: string | Date | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string => {
  if (!date) return '-';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check for invalid date
    if (isNaN(dateObj.getTime())) {
      return '-';
    }
    
    const locale = getUserLocale();
    
    // Default options for India: DD/MM/YYYY, HH:MM
    const defaultOptions: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true, // India typically uses 12-hour format
      ...options
    };
    
    return dateObj.toLocaleString(locale, defaultOptions);
  } catch (error) {
    console.error('Error formatting datetime:', error);
    return '-';
  }
};

/**
 * Format date in short format (DD/MM/YY)
 * @param date - Date string or Date object
 * @returns Formatted date string in short format
 */
export const formatDateShort = (
  date: string | Date | null | undefined
): string => {
  return formatDate(date, {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit'
  });
};

/**
 * Format date in long format with month name
 * @param date - Date string or Date object
 * @returns Formatted date string with month name
 */
export const formatDateLong = (
  date: string | Date | null | undefined
): string => {
  return formatDate(date, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

/**
 * Get relative time (e.g., "2 hours ago", "yesterday")
 * @param date - Date string or Date object
 * @returns Relative time string
 */
export const getRelativeTime = (
  date: string | Date | null | undefined
): string => {
  if (!date) return '-';
  
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    // Check for invalid date
    if (isNaN(dateObj.getTime())) {
      return '-';
    }
    
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSecs < 60) {
      return 'just now';
    } else if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays === 1) {
      return 'yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      // For older dates, show formatted date
      return formatDate(dateObj);
    }
  } catch (error) {
    console.error('Error getting relative time:', error);
    return '-';
  }
};

/**
 * Format financial year (e.g., "2024-25")
 * @param year - Year number or string
 * @returns Formatted financial year string
 */
export const formatFinancialYear = (year: string | number | null | undefined): string => {
  if (!year) return '-';
  
  const yearNum = typeof year === 'string' ? parseInt(year) : year;
  if (isNaN(yearNum)) return '-';
  
  // Indian financial year runs from April to March
  // So FY 2024 means April 2024 to March 2025
  const nextYear = (yearNum + 1) % 100; // Get last 2 digits
  return `${yearNum}-${nextYear.toString().padStart(2, '0')}`;
};