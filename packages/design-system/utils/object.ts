/**
 * Filters out empty string values from an object/dictionary
 * @param obj - The object to filter
 * @returns A new object with empty string values removed
 */
export function filterEmptyStrings<T extends Record<string, any>>(
  obj: T
): Partial<T> {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    if (value !== '') {
      acc[key as keyof T] = value;
    }
    return acc;
  }, {} as Partial<T>);
}

/**
 * Recursively filters out empty string values from nested objects
 * @param obj - The object to filter
 * @returns A new object with empty string values removed at all levels
 */
export function filterEmptyStringsDeep<T extends Record<string, any>>(
  obj: T
): any {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => filterEmptyStringsDeep(item));
  }

  return Object.entries(obj).reduce((acc, [key, value]) => {
    if (value === '') {
      return acc;
    }
    
    if (typeof value === 'object' && value !== null) {
      acc[key] = filterEmptyStringsDeep(value);
    } else {
      acc[key] = value;
    }
    
    return acc;
  }, {} as any);
}