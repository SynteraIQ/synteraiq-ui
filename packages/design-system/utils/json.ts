/**
 * Checks if a string looks like JSON by checking for opening and closing braces
 * @param str - The string to check
 * @returns True if the string contains '{' and '}'
 */
export const isJson = (str: string | Record<string, any>): boolean => {
  let value = str

  if (typeof value !== 'string') {
    value = JSON.stringify(value)
  }

  return value.includes('{') && value.includes('}');
};

/**
 * Validates if a string is valid JSON by attempting to parse it
 * @param str - The string to validate
 * @returns True if the string is valid JSON
 */
export const isValidJson = (str: string): boolean => {
  if (typeof str !== 'string') return false;
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
};

export const getJsonOrPlainText = (str: string | Record<string, any>): string => {
  if (!str) return ''
  if (isJson(str)) {
    return JSON.stringify(str)
  }

  return str as string

};
