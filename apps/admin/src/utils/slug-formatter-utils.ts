/**
 * Formats a kebab-case slug into a title case string
 * @param slug - The kebab-case slug to format (e.g., "john-doe-company")
 * @returns Formatted title case string (e.g., "John Doe Company")
 */
export function formatSlugToTitle(slug: string): string {
  return slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Formats a snake_case string into a title case string
 * @param snakeCase - The snake_case string to format (e.g., "user_name")
 * @returns Formatted title case string (e.g., "User Name")
 */
export function formatSnakeCaseToTitle(snakeCase: string): string {
  return snakeCase
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Formats a camelCase string into a title case string
 * @param camelCase - The camelCase string to format (e.g., "userName")
 * @returns Formatted title case string (e.g., "User Name")
 */
export function formatCamelCaseToTitle(camelCase: string): string {
  return camelCase
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .trim();
}