/**
 * Styling utilities for consistent UI appearance
 */

/**
 * Returns CSS classes for days-based styling
 * 
 * @param days - Number of days to style for
 * @returns Tailwind CSS classes based on days count
 * 
 * @example
 * ```ts
 * getDaysColorClasses(3)  // "text-gray-600"
 * getDaysColorClasses(8)  // "text-yellow-600"
 * getDaysColorClasses(15) // "text-red-600"
 * ```
 */
export function getDaysColorClasses(days: number | null): string {
  if (days === null || days < 0) {
    return "text-gray-400";
  }
  
  if (days <= 5) {
    return "text-gray-600";
  } else if (days <= 8) {
    return "text-yellow-600";
  } else {
    return "text-red-600";
  }
}