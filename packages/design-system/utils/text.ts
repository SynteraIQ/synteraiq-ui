/**
 * Text formatting utilities
 */

/**
 * Beautifies text by replacing underscores with spaces and capitalizing each word
 * 
 * @param text - The text to beautify (e.g., "IN_PROGRESS", "pending_approval")
 * @returns Beautified text (e.g., "In Progress", "Pending Approval")
 * 
 * @example
 * ```ts
 * beautifyText('IN_PROGRESS') // "In Progress"
 * beautifyText('pending_approval') // "Pending Approval"
 * beautifyText('AWAITING_RESPONSE') // "Awaiting Response"
 * beautifyText('completed') // "Completed"
 * beautifyText(null) // ""
 * ```
 */
export function beautifyText(text: string | null | undefined): string {
  if (!text) return '';

  return text
    .replace(/[_\-]+/g, " ")          // underscores/hyphens → space
    .replace(/([a-z])([A-Z])/g, "$1 $2") // split camelCase/PascalCase
    .trim()
    .replace(/\s+/g, " ")             // collapse spaces
    .split(" ")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Generates a URL-safe slug from text
 *
 * @param text - The text to convert to a slug
 * @param maxLength - Maximum length of the slug (default: 50)
 * @returns URL-safe slug (lowercase, alphanumeric with hyphens)
 *
 * @example
 * ```ts
 * generateSlug('Hello World') // "hello-world"
 * generateSlug('My Amazing Blog Post!!!') // "my-amazing-blog-post"
 * generateSlug('  Multiple   Spaces  ') // "multiple-spaces"
 * generateSlug('Special@#$Characters') // "specialcharacters"
 * generateSlug('Very long text that exceeds the maximum length allowed', 20) // "very-long-text-that"
 * ```
 */
export function generateSlug(text: string | null | undefined, maxLength: number = 50): string {
  if (!text) return '';

  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')    // Remove special characters except spaces and hyphens
    .replace(/\s+/g, '-')             // Replace spaces with hyphens
    .replace(/-+/g, '-')              // Replace multiple hyphens with single hyphen
    .substring(0, maxLength)          // Limit to max length
    .replace(/^-|-$/g, '');           // Remove leading/trailing hyphens
}