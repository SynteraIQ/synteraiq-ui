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